"""GF-AI-12: mock local model, actual Studio staged review, discard and approve."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
from threading import Thread
import json, os
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent
def main():
    server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(headless=True,executable_path=os.environ.get('GF_CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage'])
            page=browser.new_page(viewport={'width':1100,'height':840})
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='load')
            page.locator('#gdd').fill('# Arena\n## Gênero\nArena 2D de combate.\n## Fase 1\nDerrote inimigos.')
            page.locator('#generate').click()
            page.wait_for_function("document.querySelector('#preview').hasAttribute('srcdoc')")
            page.locator('#file-list').get_by_text('style.css',exact=True).click()
            old=page.locator('#file-editor').input_value()
            assert old.strip() and len(old)<20000
            # Mock only Ollama. Real browser fetch for all Studio resources.
            page.evaluate("""() => { const original=window.fetch; window.fetch=(url,opt)=>{if(url==='http://127.0.0.1:11434/api/chat'){const input=JSON.parse(JSON.parse(opt.body).messages[1].content);const css=input.sourceFiles['style.css'];return Promise.resolve(new Response(JSON.stringify({done:true,message:{content:JSON.stringify({summary:'visual',edits:[{path:'style.css',before:css,after:css+'\\n/* GF-AI-12 test */'}],tests:['review']})}}),{status:200}));}return original(url,opt);}; }""")
            page.locator('#ai-workspace').evaluate('(el)=>el.open=true')
            page.locator('#gf-ai-local-llm').evaluate('(el)=>el.open=true')
            page.locator('#gf-llm-mode').select_option('improve')
            page.locator('#gf-llm-scope').select_option('style')
            page.locator('#gf-llm-command').fill('Melhore o visual')
            page.locator('#gf-llm-consent').check()
            for approve in [False,True]:
                page.locator('#gf-llm-context').click()
                page.locator('#gf-llm-run').click()
                page.locator('#gf-llm-stage').click(timeout=15000)
                page.locator('#dev-candidate').wait_for(state='visible')
                assert page.locator('#file-editor').input_value()==old
                if not approve:
                    before_src=page.locator('#preview').get_attribute('srcdoc')
                    page.locator('#dev-candidate-preflight').click()
                    page.wait_for_function("document.querySelector('#dev-candidate-preflight-report').textContent.includes('GF-AI-13')",timeout=60000)
                    report=json.loads(page.locator('#dev-candidate-preflight-report').inner_text())
                    assert report['isolated'] and not report['projectMutated']
                    assert report['baseline']['ok'] and report['candidate']['ok'], report
                    assert page.locator('#preview').get_attribute('srcdoc')==before_src
                    assert page.locator('#file-editor').input_value()==old
                    page.locator('#dev-candidate-discard').click()
                    assert page.locator('#file-editor').input_value()==old
                else:
                    page.locator('#dev-candidate-accept').click()
                    page.locator('#dev-candidate').wait_for(state='hidden')
                    page.locator('#file-list').get_by_text('style.css',exact=True).click()
                    assert 'GF-AI-12 test' in page.locator('#file-editor').input_value()
            assert not errors, errors
            browser.close()
    finally:
        server.shutdown()
if __name__=='__main__':main()
