"""GF-EASY-01: fluxo inicial, melhoria/expansão reversível e mobile."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
def main():
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    origin=f'http://127.0.0.1:{server.server_port}'
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(headless=True,executable_path=os.environ.get('GF_CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-webgl'])
            try:
                page=browser.new_page(viewport={'width':1100,'height':840})
                errors=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.goto(origin+'/',wait_until='load')
                assert page.locator('#gf-quick-improve').is_disabled()
                page.locator('#gdd').fill('# Arena de teste\n## Gênero\nArena 2D de combate com inimigos.\n## Fase 1\nDerrote os inimigos.')
                page.locator('.engine-disclosure > summary').click()
                page.locator('#game-dimension').select_option('2d')
                page.locator('#game-style').select_option('arena')
                page.locator('#gf-quick-create').click()
                page.wait_for_function("!document.querySelector('#gf-quick-expand').disabled",timeout=30000)
                page.locator('#file-list').get_by_text('game.js',exact=True).click()
                before=page.locator('#file-editor').input_value()
                page.locator('#gf-quick-expand').click()
                page.locator('#gf-quick-presets').get_by_text('Nova fase',exact=True).click()
                assert page.locator('#instruction').input_value()=='Adicionar uma fase'
                page.locator('#gf-quick-prepare').click()
                page.locator('#dev-candidate').wait_for(state='visible',timeout=30000)
                assert page.locator('#file-editor').input_value()==before
                page.locator('#dev-candidate-discard').click()
                assert page.locator('#file-editor').input_value()==before
                page.locator('#gf-quick-prepare').click()
                page.locator('#dev-candidate').wait_for(state='visible',timeout=30000)
                page.locator('#dev-candidate-accept').click()
                page.wait_for_function("(old)=>document.querySelector('#file-editor').value!==old",arg=before,timeout=30000)
                page.wait_for_function("!document.querySelector('#gf-quick-undo').disabled",timeout=30000)
                page.wait_for_function("document.querySelector('#feedback').textContent.includes('QA executado:') || document.querySelector('#feedback').textContent.includes('QA não concluiu') || document.querySelector('#feedback').textContent.includes('versão anterior restaurada')",timeout=30000)
                if page.locator('#file-editor').input_value()!=before:
                    page.locator('#gf-quick-undo').click()
                page.wait_for_function("(old)=>document.querySelector('#file-editor').value===old",arg=before,timeout=30000)
                page.once('dialog',lambda d:d.dismiss())
                page.locator('#generate').click()
                assert page.locator('#file-editor').input_value()==before
                page.locator('#gf-quick-fix').click()
                assert page.locator('.qa-disclosure').evaluate('(el)=>el.open')
                assert not errors,errors
                mobile=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
                mobile.goto(origin+'/',wait_until='load')
                assert mobile.locator('#gf-quick-create').is_visible()
                assert mobile.locator('#gf-quick-create').bounding_box()['width']>80
                print('GF-EASY-01 Chromium: criação, expansão, descarte, aprovação, desfazer, proteção e mobile OK')
            finally: browser.close()
    finally: server.shutdown()
if __name__=='__main__': main()
