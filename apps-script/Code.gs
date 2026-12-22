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
 * 6. (Backups automáticos) No editor, escolha a função "instalarBackups" na barra de cima e clique em Executar.
 *    Autorize. A partir daí, todo dia às 3h é feita uma cópia da aba "records" (as últimas 7 ficam guardadas
 *    como abas ocultas "backup AAAA-MM-DD") e, aos domingos, uma cópia da planilha inteira na pasta "Viazza backups" do Drive.
 *
 * Para restaurar: em "restaurarBackup" troque a data pela do backup desejado e clique em Executar.
 * Antes de restaurar, o estado atual é salvo como "antes de restaurar AAAA-MM-DD HHmm".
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

/** Grava registros; vence o que tiver o ts mais recente.
 *  Tudo em memória e gravado de uma vez (rápido mesmo com dezenas de alterações).
 *  Se o mesmo id vier duas vezes no envio, fica a versão mais nova.
 *  "now" é a hora do servidor usada em toda a sincronização (coluna srv). */
function push_(sh, records, now) {
  const recs = (records || []).filter(r => r && typeof r.id === 'string' && r.coll);
  if (!recs.length) return { saved: 0, skipped: 0 };
  now = now || Date.now();
  const data = rows_(sh);
  const index = {};
  data.forEach((r, i) => { index[r[0]] = { dataIdx: i, ts: Number(r[3]) }; });
  const append = [];
  let saved = 0, skipped = 0, dirty = false;
  recs.forEach(r => {
    const json = JSON.stringify(r);
    if (json.length > MAX_CELL) { skipped++; return; }
    const ts = Number(r.ts) || now;
    const row = [r.id, r.trip || '', r.coll, ts, r.del ? 1 : 0, json, now];
    const cur = index[r.id];
    if (!cur) { index[r.id] = { appendIdx: append.length, ts: ts }; append.push(row); saved++; }
    else if (ts >= cur.ts) {
      if (cur.dataIdx !== undefined) { data[cur.dataIdx] = row; dirty = true; }
      else { append[cur.appendIdx] = row; }
      cur.ts = ts; saved++;
    }
  });
  if (dirty && data.length) sh.getRange(2, 1, data.length, HEAD.length).setValues(data);
  if (append.length) sh.getRange(data.length + 2, 1, append.length, HEAD.length).setValues(append);
  return { saved: saved, skipped: skipped };
}

/** Devolve registros que chegaram ao servidor depois de "since" (hora do servidor).
 *  Linhas que não dá para ler são contadas em parseErrors, para facilitar a investigação. */
function pull_(sh, since) {
  const out = [];
  let parseErrors = 0;
  rows_(sh).forEach(r => {
    const srv = Number(r[6]) || Number(r[3]);
    if (srv > since) { try { out.push(JSON.parse(r[5])); } catch (err) { parseErrors++; } }
  });
  return { records: out, parseErrors: parseErrors };
}

/** GET serve só para testar se a URL está certa: .../exec?action=ping */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'ping') return out_({ ok: true, app: 'viazza', v: 4 });
  return out_({ ok: false, error: 'use POST' });
}

/** POST (text/plain): {"action":"sync","token":"...","since":0,"records":[...]} */
function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'json inválido' }); }
  if (!authorized_(body.token)) return out_({ ok: false, error: 'chave inválida' });
  if (String(body.action || '').indexOf('photo') === 0) { try { return out_(photo_(body)); } catch (err) { return out_({ ok: false, error: String(err && err.message || err) }); } }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return out_({ ok: false, error: 'ocupado, tente de novo' });
  try {
    const sh = sheet_();
    const started = Date.now();
    const res = { ok: true, now: started };
    if (body.action === 'push' || body.action === 'sync') Object.assign(res, push_(sh, body.records, started));
    if (body.action === 'pull' || body.action === 'sync') { const p = pull_(sh, Number(body.since || 0)); res.records = p.records; if (p.parseErrors) res.parseErrors = p.parseErrors; }
    return out_(res);
  } finally {
    lock.releaseLock();
  }
}

/* ================= FOTOS (pasta "Viazza fotos" no Drive) ================= */
const PHOTO_MAX = 4 * 1024 * 1024; // base64 de até ~3 MB
function safeName_(v, max) { // só letras, números, _ e -
  const ok = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-';
  return String(v).split('').map(c => ok.indexOf(c) >= 0 ? c : '_').join('').slice(0, max);
}
function photoFolder_(trip) {
  const it = DriveApp.getFoldersByName('Viazza fotos');
  const root = it.hasNext() ? it.next() : DriveApp.createFolder('Viazza fotos');
  const name = safeName_(trip || 'geral', 60);
  const f = root.getFoldersByName(name); return f.hasNext() ? f.next() : root.createFolder(name);
}
const PHOTO_EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
/** Só aceita arquivos da pasta "Viazza fotos" (ou de uma subpasta dela). */
function inPhotoFolder_(file) {
  const ps = file.getParents();
  while (ps.hasNext()) {
    const p = ps.next();
    if (p.getName() === 'Viazza fotos') return true;
    const gp = p.getParents();
    while (gp.hasNext()) { if (gp.next().getName() === 'Viazza fotos') return true; }
  }
  return false;
}
function photoFile_(fileId) {
  const file = DriveApp.getFileById(String(fileId || ''));
  if (!inPhotoFolder_(file)) throw new Error('arquivo fora da pasta Viazza fotos');
  return file;
}
function photo_(body) {
  if (body.action === 'photoPut') {
    const data = String(body.data || ''); if (!data || data.length > PHOTO_MAX) return { ok: false, error: 'foto grande demais' };
    const mime = PHOTO_EXT[body.mime] ? body.mime : 'image/jpeg';
    const id = safeName_(body.id || ('f' + Date.now()), 40);
    const blob = Utilities.newBlob(Utilities.base64Decode(data), mime, id + PHOTO_EXT[mime]);
    const file = photoFolder_(body.trip).createFile(blob);
    return { ok: true, fileId: file.getId() };
  }
  if (body.action === 'photoGet') {
    const b = photoFile_(body.fileId).getBlob();
    return { ok: true, mime: b.getContentType(), data: Utilities.base64Encode(b.getBytes()) };
  }
  if (body.action === 'photoDel') { try { photoFile_(body.fileId).setTrashed(true); } catch (e) {} return { ok: true }; }
  return { ok: false, error: 'ação desconhecida' };
}

/* ================= BACKUPS ================= */
const BACKUP_KEEP = 7;
const TZ = 'America/Sao_Paulo';

/** Rode uma vez no editor: cria o gatilho diário e já faz o primeiro backup. */
function instalarBackups() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'backupDiario').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('backupDiario').timeBased().everyDays(1).atHour(3).inTimezone(TZ).create();
  backupDiario();
}

/** Copia a aba de dados para uma aba oculta datada e mantém as últimas 7. Aos domingos, copia a planilha no Drive. */
function backupDiario() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const src = sheet_();
    const name = 'backup ' + Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
    const old = ss.getSheetByName(name); if (old) ss.deleteSheet(old);
    const copy = src.copyTo(ss).setName(name); copy.hideSheet();
    ss.getSheets().filter(s => s.getName().indexOf('backup ') === 0 && s.getName().length === 17)
      .sort((a, b) => b.getName().localeCompare(a.getName()))
      .slice(BACKUP_KEEP).forEach(s => ss.deleteSheet(s));
    if (Utilities.formatDate(new Date(), TZ, 'u') === '7') { // domingo no fuso de Brasília
      const it = DriveApp.getFoldersByName('Viazza backups');
      const folder = it.hasNext() ? it.next() : DriveApp.createFolder('Viazza backups');
      DriveApp.getFileById(ss.getId()).makeCopy('Viazza ' + Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'), folder);
    }
  } finally { lock.releaseLock(); }
}

/** Troque a data abaixo pela do backup que quer recuperar e clique em Executar. */
function restaurarBackup() {
  const DATA = '2026-12-25'; // <- data do backup (AAAA-MM-DD)
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const bk = ss.getSheetByName('backup ' + DATA);
  if (!bk) throw new Error('Não existe a aba "backup ' + DATA + '". Veja as abas ocultas em Ver › Abas ocultas.');
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    const cur = sheet_();
    cur.copyTo(ss).setName('antes de restaurar ' + Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HHmm')).hideSheet();
    const now = Date.now();
    const rows = bk.getLastRow() > 1 ? bk.getRange(2, 1, bk.getLastRow() - 1, HEAD.length).getValues() : [];
    // os registros restaurados recebem hora nova para "vencer" nos celulares; o que não existia no backup é marcado como apagado
    const keep = {}; const out = rows.map(r => { let rec; try { rec = JSON.parse(r[5]); } catch (e) { return null; } rec.ts = now; keep[rec.id] = 1; return [rec.id, rec.trip || '', rec.coll, now, rec.del ? 1 : 0, JSON.stringify(rec), now]; }).filter(Boolean);
    rows_(cur).forEach(r => { if (keep[r[0]]) return; let rec; try { rec = JSON.parse(r[5]); } catch (e) { return; } rec.del = 1; rec.ts = now; out.push([rec.id, rec.trip || '', rec.coll, now, 1, JSON.stringify(rec), now]); });
    if (cur.getLastRow() > 1) cur.getRange(2, 1, cur.getLastRow() - 1, HEAD.length).clearContent();
    if (out.length) cur.getRange(2, 1, out.length, HEAD.length).setValues(out);
  } finally { lock.releaseLock(); }
}
