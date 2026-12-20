/**
 * VIAZZA — backend de sincronização (Google Apps Script + Google Sheets).
 *
 * Como instalar (5 minutos):
 * 1. Crie uma planilha nova no Google Sheets (ex.: "Viazza dados").
 * 2. Menu Extensões › Apps Script. Apague o conteúdo e cole este arquivo inteiro.
 * 3. Em Configurações do projeto (engrenagem) › Propriedades do script, adicione:
 *      VIAZZA_TOKEN = uma chave longa que só a família conhece (ex.: 24 letras e números)
 * 4. Implantar › Nova implantação › Tipo: App da Web
 *      Executar como: Eu  ·  Quem pode acessar: Qualquer pessoa
 *    Autorize e copie a URL que termina em /exec.
 * 5. No Viazza, abra Ajustes e cole a URL e a chave. Faça o mesmo no celular da Yasmin.
 *
 * Os dados ficam na aba "records". Só quem tem a chave lê ou grava.
 * A chave viaja sempre no corpo da requisição (POST), nunca na URL.
 *
 * Versão 2: uma única chamada "sync" envia as alterações e devolve as novidades.
 * A coluna "srv" guarda a hora do servidor em que o registro chegou; a busca de
 * novidades usa essa hora, então relógios diferentes nos celulares não fazem perder dados.
 */

const SHEET = 'records';
const HEAD = ['id', 'trip', 'coll', 'ts', 'del', 'json', 'srv'];
const MAX_CELL = 45000;

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
    sh.setFrozenRows(1);
  } else if (sh.getLastColumn() < HEAD.length) {
    sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold'); // atualiza planilhas da versão 1
  }
  return sh;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function authorized_(token) {
  const real = PropertiesService.getScriptProperties().getProperty('VIAZZA_TOKEN');
  return !!real && typeof token === 'string' && token === real;
}

function rows_(sh) {
  const last = sh.getLastRow();
  return last > 1 ? sh.getRange(2, 1, last - 1, HEAD.length).getValues() : [];
}

/** Grava registros; vence o que tiver o ts mais recente. */
function push_(sh, records) {
  const recs = (records || []).filter(r => r && typeof r.id === 'string' && r.coll);
  if (!recs.length) return { saved: 0, skipped: 0 };
  const now = Date.now();
  const index = {};
  rows_(sh).forEach((r, i) => { index[r[0]] = { row: i + 2, ts: Number(r[3]) }; });
  const append = [];
  let saved = 0, skipped = 0;
  recs.forEach(r => {
    const json = JSON.stringify(r);
    if (json.length > MAX_CELL) { skipped++; return; }
    const row = [r.id, r.trip || '', r.coll, Number(r.ts) || now, r.del ? 1 : 0, json, now];
    const cur = index[r.id];
    if (!cur) { append.push(row); index[r.id] = { row: -1, ts: row[3] }; saved++; }
    else if (row[3] >= cur.ts) {
      if (cur.row > 0) sh.getRange(cur.row, 1, 1, HEAD.length).setValues([row]);
      cur.ts = row[3]; saved++;
    }
  });
  if (append.length) sh.getRange(sh.getLastRow() + 1, 1, append.length, HEAD.length).setValues(append);
  return { saved: saved, skipped: skipped };
}

/** Devolve registros que chegaram ao servidor depois de "since" (hora do servidor). */
function pull_(sh, since) {
  const out = [];
  rows_(sh).forEach(r => {
    const srv = Number(r[6]) || Number(r[3]);
    if (srv > since) { try { out.push(JSON.parse(r[5])); } catch (err) {} }
  });
  return out;
}

/** GET serve só para testar se a URL está certa: .../exec?action=ping */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'ping') return out_({ ok: true, app: 'viazza', v: 2 });
  return out_({ ok: false, error: 'use POST' });
}

/** POST (text/plain): {"action":"sync","token":"...","since":0,"records":[...]} */
function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'json inválido' }); }
  if (!authorized_(body.token)) return out_({ ok: false, error: 'chave inválida' });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return out_({ ok: false, error: 'ocupado, tente de novo' });
  try {
    const sh = sheet_();
    const started = Date.now();
    const res = { ok: true, now: started };
    if (body.action === 'push' || body.action === 'sync') Object.assign(res, push_(sh, body.records));
    if (body.action === 'pull' || body.action === 'sync') res.records = pull_(sh, Number(body.since || 0));
    return out_(res);
  } finally {
    lock.releaseLock();
  }
}
