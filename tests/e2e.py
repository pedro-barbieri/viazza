"""Teste de ponta a ponta do Viazza: python3 tests/e2e.py
Precisa de: playwright (pip) com Chromium, reportlab (pip) e node.
Sobe o site e um backend com o Code.gs real localmente; falha (código 1) se algo quebrar."""
import asyncio, functools, urllib.parse, http.server, json, os, socket, subprocess, sys, threading, urllib.request
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out'); os.makedirs(OUT, exist_ok=True)
FIX = os.path.join(HERE, 'fixtures', 'viagem-teste.json'); VOUCH = json.loads(subprocess.check_output(['node', '-e', f"console.log(JSON.stringify(require('{HERE}/fixtures/vouchers.cjs')))"]))
def port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p
WEB, GASP = port(), port()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', WEB), functools.partial(Q, directory=ROOT)).serve_forever, daemon=True).start()
gas = subprocess.Popen(['node', os.path.join(HERE, 'gas_server.cjs'), str(GASP)])
U = f'http://127.0.0.1:{WEB}/index.html'; GAS = 'https://script.google.com/macros/s/TESTE/exec'
FAIL = []
HERO = os.path.join(OUT, 'hero.jpg')
def check(cond, msg):
    print(('✓ ' if cond else '✗ ') + msg)
    if not cond: FAIL.append(msg)
def make_photos(n, prefix, date='2031:12:25 10:30:00', size=(1200, 900)):
    from PIL import Image, ImageDraw
    paths = []
    for i in range(n):
        im = Image.new('RGB', size, (40 + i * 7 % 200, 120, 160 + i * 3 % 90)); d = ImageDraw.Draw(im); d.ellipse((200, 150, 900, 750), fill=(240, 200, 90))
        ex = Image.Exif(); ex[0x8769] = {0x9003: date}
        path = f'{OUT}/{prefix}{i}.jpg'; im.save(path, 'JPEG', quality=85, exif=ex); paths.append(path)
    return paths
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

WD = [('Q1', 'Bariloche', 'CENTRO CIVICO 38.jpg', 60, 'Q15284', 1880, 2816), ('Q2', 'Lago Nahuel Huapi', 'View from the Golf course at Llao Llao.jpg', 39, 'Q211302', 4000, 2600),
      ('Q3', 'Aeroporto de Bariloche', 'Aerolineas at Bariloche Airport.jpg', 19, 'Q644371', 3000, 2000), ('Q4', 'Cerro Catedral', 'Cerro Catedral, Argentina.jpg', 18, 'Q8502', 2272, 1704), ('Q5', 'Dina Huapi', 'Dina Huapi 24.jpg', 7, 'Q15284', 3000, 2000)]
def ii(title, w, h, a='Fotógrafa Teste'):
    t = title.replace(' ', '_')
    return {'title': f'File:{title}', 'imageinfo': [{'width': w, 'height': h, 'url': f'https://upload.wikimedia.org/x/{t}', 'thumburl': f'https://upload.wikimedia.org/wikipedia/commons/thumb/x/{t}/1920px-{t}', 'descriptionurl': f'https://commons.wikimedia.org/wiki/File:{t}', 'extmetadata': {'Artist': {'value': f'No machine-readable author provided. <a href="#">{a}</a> assumed (based on copyright claims).'}, 'LicenseShortName': {'value': 'CC BY-SA 4.0'}}}]}
async def route_wiki(r):
    u = r.request.url; J = {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'}
    if u.startswith('https://query.wikidata.org/'):
        body = {'results': {'bindings': [{'p': {'value': 'http://www.wikidata.org/entity/' + q}, 'pLabel': {'value': n}, 'img': {'value': 'http://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(f)}, 'sl': {'value': str(sl)}, 'types': {'value': ty}} for q, n, f, sl, ty, w, h in WD]}}
        await r.fulfill(status=200, headers=J, body=json.dumps(body))
    elif u.startswith('https://commons.wikimedia.org/w/api.php'):
        qs = urllib.parse.parse_qs(urllib.parse.urlparse(u).query)
        if 'titles' in qs:
            names = [t[5:] for t in qs['titles'][0].split('|')]; pages = [ii(f, w, h) for q, n, f, sl, ty, w, h in WD if f in names]
        else: pages = [ii('Bariloche lago summer atardecer.jpg', 4800, 3200)]
        await r.fulfill(status=200, headers=J, body=json.dumps({'query': {'pages': pages}}))
    elif u.startswith('https://upload.wikimedia.org/'):
        await r.fulfill(status=200, headers={'Content-Type': 'image/jpeg', 'Access-Control-Allow-Origin': '*'}, body=open(HERO, 'rb').read())
    elif 'wikipedia.org' in u:
        await r.fulfill(status=200, headers=J, body='{"query":{"pages":[]}}')
    else: await route(r)
async def novidades(b):
    errs = []; ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, service_workers='block')
    await ctx.route('**/*', route_wiki); pg = await ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
    await pg.goto(U); await pg.wait_for_timeout(500); await pg.fill('#welName', 'Ana'); await pg.click('[data-act=welcomeGo]'); await pg.wait_for_timeout(400)
    await pg.click('[data-act=closeSheet]'); await go(pg, 'ajustes', 300); await pg.set_input_files('input[data-act=import]', FIX); await pg.wait_for_timeout(600)
    await go(pg, 't/t1/hoje', 2500)
    src = await pg.evaluate("(document.querySelector('.hero2 img')||{}).src||''")
    check('Llao_Llao' in src, f'foto principal é um ponto turístico famoso (Lago Nahuel Huapi): {src[-60:]}')
    check(await pg.locator('.lmrow .lm').count() == 3, 'círculos com os lugares (sem aeroporto e sem outras cidades)')
    check('Lago Nahuel Huapi' in await pg.locator('.hchips').inner_text(), 'nome do lugar sobre a foto')
    check('Verão' in await pg.locator('.hmeta').inner_text(), 'estação aparece nas etiquetas')
    check(await pg.locator('.dcard .diorama').count() == 0, 'com foto real, a ilha sai da aba Agora')
    await pg.wait_for_timeout(800); await pg.screenshot(path=f'{OUT}/v34-agora.png')
    await pg.locator('.lmrow .lm').nth(2).click(); await pg.wait_for_timeout(600)
    check('Cerro_Catedral' in await pg.evaluate("document.querySelector('.hero2 img').src") and await pg.locator('.lm.on').count() == 1, 'tocar num círculo troca a foto')
    await pg.click('[data-act=heroInfo]'); await pg.wait_for_timeout(300); check('Fotógrafa Teste' in await pg.locator('.toast').last.inner_text(), 'crédito do autor ao tocar em informações')
    await pg.evaluate("scrollTo(0,640)"); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/v34-agora2.png')
    await go(pg, ''); check('500px-' in await pg.evaluate("(document.querySelector('.stubphoto')||{}).src||''"), 'passe usa tamanho de miniatura aceito pelo Wikimedia')
    await go(pg, 't/t1/hoje', 800)
    check(await pg.locator('#tabbar a').count() == 4 and await pg.locator('#tabbar .tplus').count() == 1, 'menu novo: Agora, Roteiro, +, Carteira, Gastos')
    await pg.click('#tabbar .tplus'); await pg.wait_for_timeout(400); check(await pg.locator('#sheet .qa').count() == 6, 'botão + abre as ações rápidas'); await pg.screenshot(path=f'{OUT}/v34-mais.png'); await pg.click('[data-act=closeSheet]'); await pg.wait_for_timeout(400)
    await pg.locator('#tabbar a', has_text='Carteira').click(); await pg.wait_for_timeout(600)
    check(await pg.locator('h1.ltitle').inner_text() == 'Carteira' and await pg.locator('a.row[href$="/mais/pagar"]').count() == 1, 'Carteira junta reservas, pagamentos e informações')
    await go(pg, 't/t1/hoje', 500); check(await pg.locator('.catgrid.org .cat').count() == 4, 'atalhos de organização na aba Agora')
    check(await pg.locator('.catgrid:not(.org) .cat').count() == 8, 'painel de categorias com 8 atalhos')
    await pg.locator('.catgrid:not(.org) .cat').first.click(); await pg.wait_for_timeout(500)
    check(await pg.locator('h1.ltitle').inner_text() == 'Voos', 'categoria Voos abre a lista de voos')
    await pg.click('.nav [data-act=newItemType]'); await pg.wait_for_timeout(400); check(await pg.locator('#sheet').is_visible(), 'adicionar a partir da categoria abre o formulário'); await pg.click('[data-act=closeSheet]'); await pg.wait_for_timeout(400)
    await go(pg, 't/t1/plano'); await pg.fill('.qadd input', 'jantar na Cervejaria 20h ARS 30000'); await pg.press('.qadd input', 'Enter'); await pg.wait_for_timeout(500)
    r = await pg.evaluate("(()=>{const R=Object.values(JSON.parse(localStorage['viazza:v1']).recs);const i=R.find(x=>x.coll==='item'&&x.title==='Jantar na Cervejaria');const e=R.find(x=>x.coll==='exp'&&x.desc==='Jantar na Cervejaria');return [i&&i.type,i&&i.time,e&&e.v,e&&e.cur]})()")
    check(r == ['food', '20:00', 30000, 'ARS'], f'adição rápida entende tipo, horário e valor: {r}')
    check(await pg.locator('.seg button[class*="dn-"]').count() >= 1, 'dias do plano mostram se estão tranquilos ou cheios')
    await go(pg, 't/t1/gastos'); check(await pg.locator('.donut svg circle').count() >= 1, 'gráfico de rosca dos gastos'); await pg.locator('.chartcard').screenshot(path=f'{OUT}/v33-grafico.png')
    await go(pg, 't/t1/malas'); n0 = await pg.locator('input.ck').count(); await pg.click('[data-act=packSuggest]'); await pg.wait_for_timeout(500)
    check(await pg.locator('input.ck').count() > n0 + 5, 'sugestões de mala adicionadas')
    await go(pg, 't/t1/mais/viagem'); await pg.click('[data-act=pickHero]'); await pg.wait_for_timeout(600)
    check(await pg.locator('.hpick-i').count() == 3, 'escolher foto lista os lugares do destino')
    await pg.locator('.hpick-i').nth(1).click(); await pg.wait_for_timeout(400)
    check(await pg.evaluate("Object.values(JSON.parse(localStorage['viazza:v1']).recs).find(x=>x.id==='t1').hero.pin===1"), 'foto escolhida fica fixa')
    await go(pg, 'mundo'); await pg.click('[data-act=newWish]'); await pg.fill('[name=wname]', 'Kyoto, Japão'); await pg.click('[data-act=sheetSave]'); await pg.wait_for_timeout(600)
    check('Kyoto' in await pg.locator('.group').filter(has_text='Kyoto').first.inner_text(), 'lista Quero conhecer')
    await pg.wait_for_timeout(800); await pg.screenshot(path=f'{OUT}/v33-mundo.png')
    check(not errs, '[novidades] nenhum erro de JavaScript' + (f': {errs}' if errs else '')); await ctx.close()
async def main():
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (1920, 1280), (70, 130, 180)); d = ImageDraw.Draw(im); d.rectangle((0, 760, 1920, 1280), fill=(40, 90, 60)); d.polygon([(200, 760), (700, 250), (1200, 760)], fill=(200, 210, 220)); im.save(HERO, 'JPEG', quality=80)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
        for scheme, w in ([] if os.environ.get("SO_NOVO") else [('light', 390), ('dark', 390), ('light', 320), ("light", 820)]):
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
                # memórias: fotos com data EXIF, legenda, capa e apresentação
                await go(pg, 't/t1/mais/fotos'); await pg.set_input_files('input[data-act=addPhotos][multiple]', make_photos(3, 'f')); await pg.wait_for_timeout(2500)
                check(await pg.locator('.pgrid .ph').count() == 3, 'três fotos adicionadas ao álbum')
                check(await pg.evaluate("Object.values(JSON.parse(localStorage['viazza:v1']).recs).filter(r=>r.coll==='photo').every(r=>r.date==='2031-12-25'&&r.thumb.length<40000)"), 'data da foto lida do EXIF e miniatura leve')
                await pg.locator('.pgrid .ph').first.click(); await pg.wait_for_timeout(600)
                await pg.fill('#sheet [name=caption]', 'Primeiro dia no lago'); await pg.click('[data-act=setCover]'); await pg.click('[data-act=sheetSave]'); await pg.wait_for_timeout(500)
                check(await pg.locator('.covb').count() == 1, 'foto definida como capa')
                await pg.click('.showcard[data-act=slideshow]'); await pg.wait_for_timeout(700); await pg.screenshot(path=f'{OUT}/show_title.png')
                check(await pg.locator('.show .bars i').count() == 5, 'apresentação com abertura, 3 fotos e encerramento')
                await pg.click('.show .snext'); await pg.wait_for_timeout(900); await pg.screenshot(path=f'{OUT}/show_photo.png')
                check(await pg.locator('.show .slide.photo img.kb').count() == 1, 'apresentação mostra a foto')
                await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500); check(await pg.locator('.show').count() == 0, 'apresentação fecha')
                await go(pg, 't/t1/hoje'); check(await pg.locator('.memcard .strip .ph').count() == 3, 'cartão de memórias na aba Agora')
                await go(pg, 't/x1/mais/fotos'); await pg.set_input_files('input[data-act=addPhotos][multiple]', make_photos(32, 'm', '2024:01:12 09:00:00', (320, 240))); await pg.wait_for_timeout(9000)
                check(await pg.locator('.pgrid .ph').count() == 30, 'limite de 30 fotos por viagem respeitado')
                await go(pg, 't/x1/hoje'); check(await pg.locator('.showcard[data-act=slideshow]').count() == 1, 'viagem passada oferece Relembrar')
                await go(pg, 'mundo'); await go(pg, '', 900); check(await pg.locator('.thumb.photo').count() >= 1, 'capa aparece no histórico')
                await go(pg, 'ajustes'); await pg.click('[data-act=showSnaps]'); await pg.wait_for_timeout(600)
                check(await pg.locator('[data-act=restoreSnap]').count() >= 1, 'backup automático local criado')
                await pg.click('[data-act=closeSheet]'); await pg.wait_for_timeout(300)
                # sincronização entre dois aparelhos com o Code.gs real
                await pg.fill('[name=url]', GAS); await pg.fill('[name=token]', 'chave-de-teste'); await pg.click('[data-act=saveCfgBtn]'); await pg.wait_for_timeout(2000)
                await go(pg, 't/t1/malas', 500)
                for st in ['busy', 'ok', 'err']:
                    sz = await pg.evaluate(f"(()=>{{const d=document.querySelector('.nav .syncdot');d.className='syncdot {st}';const r=d.getBoundingClientRect();return [r.width,r.height]}})()")
                    check(sz[0] <= 12 and sz[1] <= 12, f'bolinha de sincronização mantém o tamanho no estado {st} ({sz})')
                e2 = []; ctx2, pg2 = await page(b, 'light', 390, e2); await pg2.goto(U + '#/ajustes'); await pg2.wait_for_timeout(300)
                await pg2.fill('[name=name]', 'Bruno'); await pg2.fill('[name=url]', GAS); await pg2.fill('[name=token]', 'chave-de-teste'); await pg2.click('[data-act=saveCfgBtn]'); await pg2.wait_for_timeout(2000)
                check(await pg2.evaluate("Object.values(JSON.parse(localStorage['viazza:v1']).recs).filter(r=>r.coll==='exp'&&!r.del).length") == 1, 'segundo aparelho recebe o gasto')
                await go(pg2, 't/t1/malas'); await pg2.locator('input.ck[data-act=check]').first.check(); await pg2.wait_for_timeout(2200)
                await go(pg, 'ajustes', 200); await pg.click('[data-act=syncNow]'); await pg.wait_for_timeout(1800)
                check(await pg.evaluate("Object.values(JSON.parse(localStorage['viazza:v1']).recs).some(r=>r.coll==='check'&&r.done&&r.by==='Bruno')"), 'primeiro aparelho vê o item marcado pelo segundo')
                await go(pg, 'ajustes', 200); await pg.click('[data-act=syncNow]'); await pg.wait_for_timeout(4000)
                check(await pg.evaluate("Object.values(JSON.parse(localStorage['viazza:v1']).recs).filter(r=>r.coll==='photo'&&r.fileId).length") >= 3, 'fotos enviadas ao Drive')
                await go(pg2, 'ajustes', 200); await pg2.click('[data-act=syncNow]'); await pg2.wait_for_timeout(2500)
                await go(pg2, 't/t1/mais/fotos', 800); check(await pg2.locator('.pgrid .ph').count() == 3, 'segundo aparelho recebe o álbum')
                await pg2.locator('.pgrid .ph').first.click(); await pg2.wait_for_timeout(2500)
                info = await pg2.evaluate("(()=>{const im=document.querySelector('#phFull');const r=Object.values(JSON.parse(localStorage['viazza:v1']).recs).find(x=>x.coll==='photo'&&!x.del);return {full:im.naturalWidth,thumb:r.thumb.length,src:im.src.length}})()")
                print('   ', info); check(info['full'] >= 1000, 'segundo aparelho baixa a foto em boa qualidade do Drive')
                errs += e2; await ctx2.close()
            logged = await pg.evaluate("(JSON.parse(localStorage['viazza:v1']).ui.errors||[]).filter(e=>!/autocorreção/.test(e.msg)).map(e=>e.msg)")
            check(not errs and not logged, f'[{tag}] nenhum erro de JavaScript' + (f': {errs + logged}' if errs or logged else ''))
            await ctx.close()
        await novidades(b)
        await b.close()
    gas.terminate()
    print(f"\n{'TUDO CERTO' if not FAIL else str(len(FAIL)) + ' FALHA(S)'}"); sys.exit(1 if FAIL else 0)
asyncio.run(main())
