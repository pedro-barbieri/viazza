/* Viazza · cofre de documentos pessoais.
   - Fica só neste aparelho (IndexedDB). Não vai para a planilha, o Drive ou o GitHub.
   - Conteúdo (número, anotações, fotos e PDFs) criptografado com AES-256-GCM.
   - Chave derivada da senha do cofre (PBKDF2-SHA256, 310 mil iterações) e mantida só na memória enquanto aberto.
   - Fora da criptografia ficam apenas tipo, pessoa e validade, para avisar vencimentos com o cofre fechado.
   - Esqueceu a senha: não há recuperação; é possível apagar o cofre e começar de novo. */
(function (root) {
  'use strict';
  const LS = 'viazza:cofre', DBN = 'viazza-cofre', ST = 'docs', ITER = 310000;
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = u8 => { let s = ''; const a = new Uint8Array(u8); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  let key = null, timer = 0, hiddenAt = 0;
  const IDLE = 4 * 60e3;

  function cfg() { try { return JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { return null; } }
  async function derive(pass, salt) {
    const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function seal(k, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(obj))); return { iv: b64(iv), ct: b64(ct) }; }
  async function open(k, box) { const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, k, unb64(box.ct)); return JSON.parse(dec.decode(pt)); }
  function idb() { return new Promise((res, rej) => { const r = indexedDB.open(DBN, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function tx(mode, fn) { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction(ST, mode), s = t.objectStore(ST); const out = fn(s); t.oncomplete = () => { db.close(); res(out && out.result !== undefined ? out.result : out); }; t.onerror = () => { db.close(); rej(t.error); }; }); }
  function touch() { clearTimeout(timer); timer = setTimeout(lock, IDLE); }
  function lock() { key = null; clearTimeout(timer); try { root.dispatchEvent && root.dispatchEvent(new Event('cofre-lock')); } catch (e) {} }
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else if (key && Date.now() - hiddenAt > 60e3) lock(); });

  const API = {
    supported: () => !!(root.crypto && crypto.subtle && root.indexedDB),
    isSetup: () => !!cfg(),
    isOpen: () => !!key,
    lock,
    async setup(pass) {
      if (String(pass || '').length < 6) throw new Error('A senha precisa ter pelo menos 6 caracteres');
      const salt = crypto.getRandomValues(new Uint8Array(16)); const k = await derive(pass, salt);
      localStorage.setItem(LS, JSON.stringify({ v: 1, salt: b64(salt), iter: ITER, check: await seal(k, 'viazza-ok') }));
      key = k; touch(); return true;
    },
    async unlock(pass) {
      const c = cfg(); if (!c) return false;
      try { const k = await derive(pass, unb64(c.salt)); if ((await open(k, c.check)) !== 'viazza-ok') return false; key = k; touch(); return true; } catch (e) { return false; }
    },
    async list() { const all = await tx('readonly', s => s.getAll()); return (all || []).map(d => ({ id: d.id, meta: d.meta, ts: d.ts })).sort((a, b) => (a.meta.person || '').localeCompare(b.meta.person || '') || (a.meta.type || '').localeCompare(b.meta.type || '')); },
    async get(id) { if (!key) throw new Error('Cofre fechado'); touch(); const d = await tx('readonly', s => s.get(id)); return d ? { id: d.id, meta: d.meta, secret: await open(key, d.box) } : null; },
    async put(doc) {
      if (!key) throw new Error('Cofre fechado'); touch();
      const id = doc.id || ('d' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
      const meta = { type: String(doc.meta.type || 'Documento').slice(0, 40), person: String(doc.meta.person || '').slice(0, 60), exp: /^\d{4}-\d{2}-\d{2}$/.test(doc.meta.exp || '') ? doc.meta.exp : '' };
      const box = await seal(key, doc.secret || {});
      await tx('readwrite', s => s.put({ id, meta, box, ts: Date.now() })); return id;
    },
    async del(id) { await tx('readwrite', s => s.delete(id)); },
    async reset() { key = null; localStorage.removeItem(LS); await new Promise(r => { const q = indexedDB.deleteDatabase(DBN); q.onsuccess = q.onerror = q.onblocked = () => r(); }); }
  };
  root.ViazzaCofre = API;
})(typeof window !== 'undefined' ? window : globalThis);
