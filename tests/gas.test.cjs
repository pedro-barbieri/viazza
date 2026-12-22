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
  const iter = list => { let k = 0; return { hasNext: () => k < list.length, next: () => list[k++] }; };
  const folder = (name, parent) => { const me = { name, getName: () => name, getParents: () => iter(parent ? [parent] : []) };
    me.getFoldersByName = n => iter([folder(n, me)]); me.createFolder = n => folder(n, me);
    me.createFile = blob => { const id = 'file' + (++seq); files[id] = { blob, trashed: false, parent: me }; return { getId: () => id }; }; return me; };
  ctx.DriveApp = { getFoldersByName: n => ({ hasNext: () => false }), createFolder: n => folder(n),
    getFileById: id => { if (!files[id]) throw new Error('arquivo não encontrado'); return { getBlob: () => files[id].blob, getParents: () => iter(files[id].parent ? [files[id].parent] : []), setTrashed: v => { files[id].trashed = v; } }; } };
  ctx.__addOutsideFile = () => { const id = 'fora' + (++seq); files[id] = { blob: { getBytes: () => Buffer.from('segredo'), getContentType: () => 'text/plain' }, trashed: false, parent: folder('Meus documentos') }; return id; };
  ctx.Utilities = { base64Decode: s => Buffer.from(s, 'base64'), base64Encode: b => Buffer.from(b).toString('base64'),
    newBlob: (bytes, mime, name) => ({ getBytes: () => bytes, getContentType: () => mime, getName: () => name, name }),
    formatDate: (d, tz, f) => f === 'u' ? String(((d.getUTCDay() + 6) % 7) + 1) : d.toISOString().slice(0, 10) };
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
  r = g.post({ action: 'sync', token: T, since: 0, records: [{ id: 'dup', coll: 'item', ts: 100, v: 'velha' }, { id: 'dup', coll: 'item', ts: 200, v: 'nova' }] });
  r = g.post({ action: 'pull', token: T, since: 0 }); assert.equal(r.records.filter(x => x.id === 'dup').length, 1); assert.equal(r.records.find(x => x.id === 'dup').v, 'nova', 'mesmo id duas vezes no envio: fica a mais nova');
  const many = []; for (let k = 0; k < 60; k++) many.push({ id: 'm' + k, coll: 'check', ts: 300 + k, text: 'x' + k }); g.post({ action: 'sync', token: T, since: 0, records: many });
  const upd = many.map(x => ({ ...x, ts: x.ts + 1000, text: 'novo' })); const r2 = g.post({ action: 'sync', token: T, since: 0, records: upd }); assert.equal(r2.saved, 60);
  assert.ok(g.post({ action: 'pull', token: T, since: 0 }).records.filter(x => /^m\d+$/.test(x.id)).every(x => x.text === 'novo'), '60 alterações gravadas de uma vez');
  const s1 = g.post({ action: 'sync', token: T, since: 0, records: [{ id: 'eco', coll: 'item', ts: 9000 }] });
  const s2 = g.post({ action: 'sync', token: T, since: s1.now, records: [] }); assert.ok(!s2.records.some(x => x.id === 'eco'), 'o aparelho não recebe de volta o que acabou de enviar');
  console.log('✓ sincronização: duplicados no mesmo envio, gravação em lote, sem eco');
  const img = Buffer.from('fototeste').toString('base64');
  r = g.post({ action: 'photoPut', token: 'errada', data: img }); assert.equal(r.ok, false, 'foto exige chave');
  r = g.post({ action: 'photoPut', token: T, trip: 't1', id: 'ph1', mime: 'image/jpeg', data: img }); assert.ok(r.ok && r.fileId);
  const got = g.post({ action: 'photoGet', token: T, fileId: r.fileId }); assert.equal(got.data, img);
  assert.equal(g.post({ action: 'photoPut', token: T, data: 'x'.repeat(5 * 1024 * 1024) }).ok, false, 'foto grande demais é recusada');
  g.post({ action: 'photoDel', token: T, fileId: r.fileId }); assert.equal(g.__files[r.fileId].trashed, true);
  const png = g.post({ action: 'photoPut', token: T, trip: 't1', id: 'ph2', mime: 'image/png', data: img }); assert.equal(g.__files[png.fileId].blob.name, 'ph2.png', 'extensão conforme o tipo da imagem');
  const fora = g.__addOutsideFile();
  assert.equal(g.post({ action: 'photoGet', token: T, fileId: fora }).ok, false, 'não lê arquivo fora da pasta Viazza fotos');
  g.post({ action: 'photoDel', token: T, fileId: fora }); assert.equal(g.__files[fora].trashed, false, 'não apaga arquivo fora da pasta Viazza fotos');
  console.log('✓ fotos: extensão certa e só arquivos da pasta Viazza fotos');
  console.log('✓ backend: fotos no Drive (enviar, baixar, limite, lixeira)');
}
