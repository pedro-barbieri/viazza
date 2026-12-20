"""Teste de ponta a ponta do Viazza: python3 tests/e2e.py
Precisa de: playwright (pip) com Chromium, reportlab (pip) e node.
Sobe o site e um backend com o Code.gs real localmente; falha (código 1) se algo quebrar."""
import asyncio, functools, http.server, json, os, socket, subprocess, sys, threading, urllib.request
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out'); os.makedirs(OUT, exist_ok=True)
FIX = os.path.join(HERE, 'fixtures', 'trip.viazza.json'); VOUCH = json.loads(subprocess.check_output(['node', '-e', f"console.log(JSON.stringify(require('{HERE}/fixtures/vouchers.cjs')))"]))
def port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p
WEB, GASP = port(), port()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', WEB), functools.partial(Q, directory=ROOT)).serve_forever, daemon=True).start()
gas = subprocess.Popen(['node', os.path.join(HERE, 'gas_server.cjs'), str(GASP)])
U = f'http://127.0.0.1:{WEB}/index.html'; GAS = 'https://script.google.com/macros/s/TESTE/exec'
FAIL = []
def check(cond, msg):
    print(('✓ ' if cond else '✗ ') + msg)
    if not cond: FAIL.append(msg)
def make_pdf(text, path):
    from reportlab.pdfgen import canvas
    c = canvas.Canvas(path); y = 800
    for l in text.split('\n'): c.drawString(50, y, l.replace('→', '->')); y -= 18
    c.save()
async def route(r):
    u = r.request.url
    if u.startswith('https://script.google.com'):
        data = r.request.post_data.encode() if r.request.post_data else None
        body = urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{GASP}/', data=data, method=r.request.method)).read()
        await r.fulfill(status=200, headers={'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'}, body=body)
    elif u.startswith(f'http://127.0.0.1:{WEB}'): await r.continue_()
    else: await r.abort()
async def page(b, scheme='light', w=390, errs=None):
    ctx = await b.new_context(viewport={'width': w, 'height': 844}, device_scale_factor=2, color_scheme=scheme, service_workers='block')
    await ctx.route('**/*', route); pg = await ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: m.type == 'error' and 'Failed to load resource' not in m.text and 'net::' not in m.text and errs.append(m.text))
    pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
    return ctx, pg
async def go(pg, h, t=600): await pg.evaluate(f"location.hash='#/{h}'"); await pg.wait_for_timeout(t)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
        for scheme, w in [('light', 390), ('dark', 390), ('light', 320), ('light', 820)]:
            errs = []; ctx, pg = await page(b, scheme, w, errs); tag = f'{scheme}{w}'
            await pg.goto(U); await pg.wait_for_timeout(600)
            check(await pg.locator('.welcome').count() == 1, f'[{tag}] boas-vindas no primeiro uso')
            await pg.fill('#welName', 'Ana'); await pg.click('[data-act=welcomeGo]'); await pg.wait_for_timeout(500)
            check(await pg.locator('#sheet [name=name]').count() == 1, f'[{tag}] nova viagem abre o formulário')
            await pg.click('[data-act=closeSheet]'); await pg.wait_for_timeout(500)
            await go(pg, 'ajustes', 300); await pg.set_input_files('input[data-act=import]', FIX); await pg.wait_for_timeout(600)
            await go(pg, '', 1200); check(await pg.locator('.pass').count() == 1, f'[{tag}] passe da viagem aparece')
            await pg.screenshot(path=f'{OUT}/home_{tag}.png')
            for h in ['t/t1/hoje', 't/t1/plano', 't/t1/malas', 't/t1/gastos', 't/t1/mais', 't/t1/mais/pagar', 't/t1/mais/reservas', 't/t1/mais/pessoas', 't/t1/mais/info', 't/t1/mais/viagem', 't/x1/hoje', 'mundo', 'ajustes']:
                await go(pg, h, 700); n = await pg.evaluate("document.querySelector('#app').innerText.length")
                check(n > 40, f'[{tag}] tela #{h} renderiza'); await pg.screenshot(path=f"{OUT}/{h.replace('/', '_')}_{tag}.png")
            # estouro horizontal
            for h in ['', 't/t1/hoje', 'mundo']:
                await go(pg, h, 600); ov = await pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
                check(ov <= 1, f'[{tag}] sem rolagem lateral em #{h}')
            if tag == 'light390':
                make_pdf(VOUCH['booking'], f'{OUT}/booking.pdf')
                await go(pg, 't/t1/plano'); await pg.click('button.circ[data-act=newItem]'); await pg.wait_for_timeout(400)
                await pg.set_input_files('#sheet input[data-act=importFile]', f'{OUT}/booking.pdf'); await pg.wait_for_timeout(3500)
                check(await pg.locator('#sheet .rev').count() == 2, 'PDF de hotel vira check-in e check-out')
                await pg.click('[data-act=sheetSave]'); await pg.wait_for_timeout(700)
                await pg.click('button.circ[data-act=newItem]'); await pg.wait_for_timeout(400); await pg.click('[data-act=importPaste]'); await pg.wait_for_timeout(300)
                await pg.fill('#sheet [name=paste]', VOUCH['aerolineas']); await pg.click('[data-act=sheetSave]'); await pg.wait_for_timeout(500)
                check(await pg.locator('#sheet .revh .ck:not(:checked)').count() == 1, 'voo já existente vem desmarcado')
                await pg.click('[data-act=closeSheet]'); await pg.wait_for_timeout(400)
                await go(pg, 't/t1/gastos'); await pg.click('button.circ[data-act=newExp]'); await pg.wait_for_timeout(400)
                await pg.fill('#sheet [name=desc]', 'Almoço'); await pg.fill('#sheet [name=v]', '1.234,50'); await pg.click('[data-act=sheetSave]'); await pg.wait_for_timeout(500)
                check(await pg.locator('[data-act=openExp]').count() == 1, 'gasto lançado (valor com vírgula)')
                await pg.click('[data-act=openExp]'); await pg.wait_for_timeout(400); await pg.click('[data-act=delExp]'); await pg.wait_for_timeout(400)
                await pg.click('.tact'); await pg.wait_for_timeout(400); check(await pg.locator('[data-act=openExp]').count() == 1, 'desfazer exclusão funciona')
                await go(pg, 't/t1/mais/pagar'); await pg.click('.pbtn[data-act=newCard]'); await pg.wait_for_timeout(300)
                await pg.select_option('#sheet [name=preset]', 'Wise'); await pg.click('[data-act=sheetSave]'); await pg.wait_for_timeout(400)
                check(await pg.locator('.verdict').count() == 1, 'comparador indica o melhor cartão')
                await go(pg, 'ajustes'); await pg.click('[data-act=showSnaps]'); await pg.wait_for_timeout(600)
                check(await pg.locator('[data-act=restoreSnap]').count() >= 1, 'backup automático local criado')
                await pg.click('[data-act=closeSheet]'); await pg.wait_for_timeout(300)
                # sincronização entre dois aparelhos com o Code.gs real
                await pg.fill('[name=url]', GAS); await pg.fill('[name=token]', 'chave-de-teste'); await pg.click('[data-act=saveCfgBtn]'); await pg.wait_for_timeout(2000)
                e2 = []; ctx2, pg2 = await page(b, 'light', 390, e2); await pg2.goto(U + '#/ajustes'); await pg2.wait_for_timeout(300)
                await pg2.fill('[name=name]', 'Bruno'); await pg2.fill('[name=url]', GAS); await pg2.fill('[name=token]', 'chave-de-teste'); await pg2.click('[data-act=saveCfgBtn]'); await pg2.wait_for_timeout(2000)
                check(await pg2.evaluate("Object.values(JSON.parse(localStorage['viazza:v1']).recs).filter(r=>r.coll==='exp'&&!r.del).length") == 1, 'segundo aparelho recebe o gasto')
                await go(pg2, 't/t1/malas'); await pg2.locator('input.ck[data-act=check]').first.check(); await pg2.wait_for_timeout(2200)
                await go(pg, 'ajustes', 200); await pg.click('[data-act=syncNow]'); await pg.wait_for_timeout(1800)
                check(await pg.evaluate("Object.values(JSON.parse(localStorage['viazza:v1']).recs).some(r=>r.coll==='check'&&r.done&&r.by==='Bruno')"), 'primeiro aparelho vê o item marcado pelo segundo')
                errs += e2; await ctx2.close()
            logged = await pg.evaluate("(JSON.parse(localStorage['viazza:v1']).ui.errors||[]).filter(e=>!/autocorreção/.test(e.msg)).map(e=>e.msg)")
            check(not errs and not logged, f'[{tag}] nenhum erro de JavaScript' + (f': {errs + logged}' if errs or logged else ''))
            await ctx.close()
        await b.close()
    gas.terminate()
    print(f"\n{'TUDO CERTO' if not FAIL else str(len(FAIL)) + ' FALHA(S)'}"); sys.exit(1 if FAIL else 0)
asyncio.run(main())
