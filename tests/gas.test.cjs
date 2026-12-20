// Testa o apps-script/Code.gs real com uma planilha simulada: node tests/gas.test.cjs
const assert = require('assert'), fs = require('fs'), vm = require('vm'), path = require('path');
function makeGas() {
  const rows = []; let header = null;
  const sheet = { getLastRow: () => header ? rows.length + 1 : 0, getLastColumn: () => header ? header.length : 0, setFrozenRows() {},
    getRange(r, c, nr, nc) { return { setValues(v) { if (r === 1) { header = v[0]; return this; } v.forEach((row, i) => { rows[r - 2 + i] = row.slice(); }); return this; },
      getValues() { const o = []; for (let i = 0; i < nr; i++) o.push((rows[r - 2 + i] || []).slice(c - 1, c - 1 + nc)); return o; }, setFontWeight() { return this; } }; } };
  const ctx = { SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => header ? sheet : null, insertSheet: () => { header = []; return sheet; } }) },
    ContentService: { createTextOutput: s => ({ setMimeType() { return this; }, s }), MimeType: { JSON: 'json' } },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => 'chave-de-teste' }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {} }) }, Date, JSON, Number, Object, String, console };
  // Drive simulado: pastas e arquivos em memória
  const files = {}; let seq = 0;
  const folder = name => ({ name, getFoldersByName: n => { const f = folder(n); return { hasNext: () => true, next: () => f }; }, createFolder: n => folder(n),
    createFile: blob => { const id = 'file' + (++seq); files[id] = { blob, trashed: false }; return { getId: () => id }; } });
  ctx.DriveApp = { getFoldersByName: n => ({ hasNext: () => false }), createFolder: n => folder(n),
    getFileById: id => { if (!files[id]) throw new Error('arquivo não encontrado'); return { getBlob: () => files[id].blob, setTrashed: v => { files[id].trashed = v; } }; } };
  ctx.Utilities = { base64Decode: s => Buffer.from(s, 'base64'), base64Encode: b => Buffer.from(b).toString('base64'),
    newBlob: (bytes, mime, name) => ({ getBytes: () => bytes, getContentType: () => mime, name }) };
  ctx.__files = files;
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, '../apps-script/Code.gs'), 'utf8'), ctx);
  ctx.post = b => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(b) } }).s); return ctx;
}
module.exports = { makeGas };
if (require.main === module) {
  const g = makeGas(); const T = 'chave-de-teste';
  assert.equal(JSON.parse(g.doGet({ parameter: { action: 'ping' } }).s).ok, true);
  assert.equal(g.post({ action: 'sync', token: 'errada' }).ok, false);
  assert.equal(g.post({ action: 'sync' }).ok, false);
  let r = g.post({ action: 'sync', token: T, since: 0, records: [{ id: 'a', coll: 'exp', trip: 't', ts: 10, v: 1 }] }); assert.equal(r.saved, 1);
  r = g.post({ action: 'sync', token: T, since: 0, records: [{ id: 'a', coll: 'exp', trip: 't', ts: 5, v: 2 }] }); assert.equal(r.saved, 0, 'versão mais antiga não sobrescreve');
  r = g.post({ action: 'sync', token: T, since: 0, records: [{ id: 'a', coll: 'exp', trip: 't', ts: 20, v: 3 }] }); assert.equal(r.records.find(x => x.id === 'a').v, 3);
  r = g.post({ action: 'pull', token: T, since: r.now + 1000 }); assert.equal(r.records.length, 0, 'nada novo depois de since');
  r = g.post({ action: 'sync', token: T, since: 0, records: [{ id: 'grande', coll: 'info', ts: 1, body: 'x'.repeat(50000) }] }); assert.equal(r.skipped, 1, 'registro gigante é recusado');
  r = g.post({ action: 'sync', token: T, since: 0, records: [null, { coll: 'x' }, { id: 5, coll: 'x' }] }); assert.equal(r.ok, true);
  console.log('✓ backend: autenticação, versão mais nova vence, busca incremental, limites');
  const img = Buffer.from('fototeste').toString('base64');
  r = g.post({ action: 'photoPut', token: 'errada', data: img }); assert.equal(r.ok, false, 'foto exige chave');
  r = g.post({ action: 'photoPut', token: T, trip: 't1', id: 'ph1', mime: 'image/jpeg', data: img }); assert.ok(r.ok && r.fileId);
  const got = g.post({ action: 'photoGet', token: T, fileId: r.fileId }); assert.equal(got.data, img);
  assert.equal(g.post({ action: 'photoPut', token: T, data: 'x'.repeat(5 * 1024 * 1024) }).ok, false, 'foto grande demais é recusada');
  g.post({ action: 'photoDel', token: T, fileId: r.fileId }); assert.equal(g.__files[r.fileId].trashed, true);
  console.log('✓ backend: fotos no Drive (enviar, baixar, limite, lixeira)');
}
