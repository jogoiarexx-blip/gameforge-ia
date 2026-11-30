"""Real local creation, conflict guards, portable evidence and previous-project restore."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
import json, os, tempfile, zipfile
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def run():
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
            browser=p.chromium.launch(headless=True,executable_path=os.environ.get('GF_CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage'])
            try:
                page=browser.new_page(viewport={'width':1280,'height':1000},accept_downloads=True)
                errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
                page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='load')
                page.locator('#gdd').fill('# Patrulha\nJogo de arena 2D com movimento WASD e três fases.')
                page.locator('#instruction').fill('Crie uma arena 2D com movimento pelo teclado e três fases.')
                page.locator('#generate').click()
                page.locator('#file-list').get_by_text('game.js',exact=True).click()
                original=page.locator('#file-editor').input_value()
                def create():
                    page.locator('#autonomous-create').click()
                    page.wait_for_function("!document.querySelector('#autonomous-create').disabled",timeout=60000)
                    assert page.locator('#autonomous-use').is_enabled(),page.locator('#autonomous-status').inner_text()
                create()
                assert page.locator('#file-editor').input_value()==original
                assert not page.locator('iframe[title="Teste isolado do candidato"]').count()
                report=json.loads(page.locator('#autonomous-report').text_content())
                assert report['completeGameVerified'] is False and report['stages']==3
                assert all(r['result']=='PASS' for r in report['results']),report
                page.locator('#file-editor').fill(original+'\n// unsaved')
                page.locator('#autonomous-use').click()
                assert 'Salve a edição' in page.locator('#autonomous-status').inner_text()
                page.locator('#file-editor').fill(original)
                create()
                page.locator('#instruction').fill('Pedido alterado depois do teste')
                page.locator('#autonomous-use').click()
                assert 'mudou' in page.locator('#autonomous-status').inner_text()
                page.locator('#instruction').fill('Crie uma arena 2D com movimento pelo teclado e três fases.')
                create()
                with page.expect_download(timeout=30000) as backup:page.locator('#autonomous-use').click()
                assert 'aberto no Studio' in page.locator('#autonomous-status').inner_text()
                assert page.locator('#autonomous-restore').is_enabled()
                with page.expect_download(timeout=30000) as d:page.locator('#export').click()
                target=Path(tmp)/'creation.zip';d.value.save_as(target)
                with zipfile.ZipFile(target) as archive:
                    for name in ['RELATORIO_CRIACAO_AUTONOMA.json','RESULTADOS_TESTES_GF15.json','RELATORIO_TESTES_GF15.md','COMANDO_ORIGINAL.md']:
                        assert name in archive.namelist(),name
                page.locator('#autonomous-restore').click()
                assert 'anterior restaurado' in page.locator('#autonomous-status').inner_text()
                page.locator('#file-list').get_by_text('game.js',exact=True).click()
                assert page.locator('#file-editor').input_value()==original
                assert not errors,errors
                print('Autonomous creation: isolated QA, unsaved/stale guards, ZIP and restore passed')
            finally:browser.close()
    finally:server.shutdown()
if __name__=='__main__':run()
