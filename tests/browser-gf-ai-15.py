"""GF-AI-15: native generation, actual disposable browser QA, ZIP and active project preservation."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import os,json,zipfile
ROOT=Path(__file__).resolve().parent.parent
def main():
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(headless=True,executable_path=os.environ.get('GF_CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage'])
            page=browser.new_page(viewport={'width':1100,'height':840},accept_downloads=True)
            page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='load')
            page.locator('#gdd').fill('# Arena original\n## Gênero\nArena 2D de combate.\n## Fase 1\nDerrote inimigos.')
            page.locator('#generate').click()
            page.wait_for_function("document.querySelector('#preview').hasAttribute('srcdoc')")
            original=page.locator('#preview').get_attribute('srcdoc')
            gdd=page.locator('#gdd').input_value()
            page.locator('#ai-workspace').evaluate('(el)=>el.open=true')
            page.locator('#gf-ai-factory').evaluate('(el)=>el.open=true')
            page.locator('#gf-factory-brief').fill('# Arena nova\n## Gênero\nArena 2D de combate.\n## Fase 1\nDerrote inimigos.')
            page.locator('#gf-factory-run').click()
            page.wait_for_function("document.querySelector('#gf-factory-report').textContent.includes('GF-AI-15')",timeout=60000)
            r=json.loads(page.locator('#gf-factory-report').inner_text())
            assert r['qa']['ok'] and r['status']!='SMOKE_FAILED',r
            assert r['projectMutated']==False and r['gameplayVerified']==False
            assert page.locator('#gdd').input_value()==gdd
            assert page.locator('#preview').get_attribute('srcdoc')==original
            page.on('dialog',lambda d:d.accept())
            with page.expect_download() as info:page.locator('#gf-factory-export').click()
            with zipfile.ZipFile(info.value.path()) as z:
                assert {'index.html','style.css','game.js','RELATORIO_GF_AI_15.json'}<=set(z.namelist())
            browser.close()
    finally:server.shutdown()
if __name__=='__main__':main()
