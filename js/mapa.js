/* Viazza · mapa leve (sem bibliotecas): mapa base em blocos (CARTO Voyager, dados © OpenStreetMap),
   arrastar, pinça, roda do mouse, toque duplo, pins numerados e linha da sequência do dia.
   ViazzaMapa.create(el, {center:[lat,lon], zoom, onPick(id), onTap(lat,lon)}) */
(function (root) {
  'use strict';
  const TILE = 256, MINZ = 2, MAXZ = 19;
  const URL_T = (z, x, y) => `https://${'abcd'[(x + y) % 4]}.basemaps.cartocdn.com/rastertiles/voyager/${z}/${x}/${y}${(root.devicePixelRatio || 1) > 1 ? '@2x' : ''}.png`;
  const clampLat = l => Math.max(-85.05, Math.min(85.05, l));
  const proj = (lat, lon) => { const s = Math.sin(clampLat(lat) * Math.PI / 180); return [(lon + 180) / 360, 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)]; };
  const unproj = (x, y) => [Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI, x * 360 - 180];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function create(el, opt) {
    opt = opt || {};
    el.classList.add('vmap'); el.innerHTML = '<div class="vm-t"></div><svg class="vm-r"></svg><div class="vm-m"></div><div class="vm-attr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · © <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a></div><div class="vm-z"><button type="button" aria-label="Aproximar">+</button><button type="button" aria-label="Afastar">−</button></div>';
    const tl = el.querySelector('.vm-t'), svg = el.querySelector('.vm-r'), ml = el.querySelector('.vm-m');
    let c = proj(...(opt.center || [-15, -50])), zoom = opt.zoom || 12, markers = [], route = [], tiles = new Map(), raf = 0, sel = null, dead = false;
    const W = () => el.clientWidth, H = () => el.clientHeight;
    const scale = () => TILE * Math.pow(2, zoom);
    const toPx = (lat, lon) => { const p = proj(lat, lon), s = scale(); return [(p[0] - c[0]) * s + W() / 2, (p[1] - c[1]) * s + H() / 2]; };
    const fromPx = (x, y) => { const s = scale(); return unproj(c[0] + (x - W() / 2) / s, c[1] + (y - H() / 2) / s); };
    function draw() {
      raf = 0; if (dead) return;
      const z = Math.max(MINZ, Math.min(MAXZ, Math.round(zoom))), k = Math.pow(2, zoom - z), ts = TILE * k, n = Math.pow(2, z);
      const cx = c[0] * n * TILE * k, cy = c[1] * n * TILE * k, x0 = Math.floor((cx - W() / 2) / ts), x1 = Math.floor((cx + W() / 2) / ts), y0 = Math.max(0, Math.floor((cy - H() / 2) / ts)), y1 = Math.min(n - 1, Math.floor((cy + H() / 2) / ts));
      const keep = new Set();
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
        const xx = ((x % n) + n) % n, key = z + '/' + xx + '/' + y + '/' + x; keep.add(key);
        let im = tiles.get(key); if (!im) { im = new Image(); im.alt = ''; im.decoding = 'async'; im.draggable = false; im.onerror = () => im.classList.add('err'); im.onload = () => im.classList.add('ok'); im.src = URL_T(z, xx, y); tl.appendChild(im); tiles.set(key, im); }
        im.style.cssText = `width:${ts + .5}px;height:${ts + .5}px;transform:translate(${x * ts - cx + W() / 2}px,${y * ts - cy + H() / 2}px)`;
      }
      tiles.forEach((im, key) => { if (!keep.has(key)) { im.remove(); tiles.delete(key); } });
      markers.forEach(m => { const [x, y] = toPx(m.lat, m.lon); m.el.style.transform = `translate(${x}px,${y}px)`; m.el.classList.toggle('on', m.id === sel); });
      svg.setAttribute('width', W()); svg.setAttribute('height', H());
      svg.innerHTML = route.length > 1 ? `<polyline points="${route.map(p => toPx(p[0], p[1]).map(v => v.toFixed(1)).join(',')).join(' ')}"/>` : '';
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(draw); };
    function zoomAt(nz, px, py) { nz = Math.max(MINZ, Math.min(MAXZ, nz)); const before = fromPx(px, py); zoom = nz; const p = proj(...before), s = scale(); c = [p[0] - (px - W() / 2) / s, p[1] - (py - H() / 2) / s]; req(); }
    /* gestos */
    const pts = new Map(); let last = null, moved = 0, downAt = 0, lastTap = 0, downPin = null;
    el.addEventListener('pointerdown', e => { if (e.target.closest('.vm-z,.vm-attr')) return; downPin = e.target.closest('.vm-pin'); try { el.setPointerCapture(e.pointerId); } catch (x) {} pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; downAt = Date.now(); last = null; });
    el.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) { const dx = e.clientX - prev[0], dy = e.clientY - prev[1]; moved += Math.abs(dx) + Math.abs(dy); const s = scale(); c = [c[0] - dx / s, Math.max(0, Math.min(1, c[1] - dy / s))]; req(); }
      else if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = el.getBoundingClientRect(), mx = (a[0] + b[0]) / 2 - r.left, my = (a[1] + b[1]) / 2 - r.top; if (last) zoomAt(zoom + Math.log2(d / last), mx, my); last = d; moved = 99; }
    });
    const up = e => {
      const was = pts.has(e.pointerId); pts.delete(e.pointerId); if (pts.size < 2) last = null; if (!was || pts.size) return;
      if (moved < 8 && Date.now() - downAt < 400) {
        const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, pin = downPin;
        if (pin) { sel = pin.dataset.id; req(); opt.onPick && opt.onPick(pin.dataset.id); return; }
        if (Date.now() - lastTap < 300) { zoomAt(zoom + 1, x, y); lastTap = 0; return; }
        lastTap = Date.now(); const ll = fromPx(x, y); opt.onTap && opt.onTap(ll[0], ll[1]);
      }
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); const r = el.getBoundingClientRect(); zoomAt(zoom - e.deltaY / 300, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    const zb = el.querySelectorAll('.vm-z button'); zb[0].onclick = () => zoomAt(zoom + 1, W() / 2, H() / 2); zb[1].onclick = () => zoomAt(zoom - 1, W() / 2, H() / 2);
    const ro = root.ResizeObserver ? new ResizeObserver(req) : null; ro && ro.observe(el);
    const api = {
      setMarkers(list) { ml.innerHTML = ''; markers = (list || []).filter(m => isFinite(m.lat) && isFinite(m.lon)).map(m => { const d = document.createElement('button'); d.type = 'button'; d.className = 'vm-pin ' + (m.cls || ''); d.dataset.id = m.id; d.setAttribute('aria-label', m.title || 'Local'); d.innerHTML = `<span>${esc(m.label == null ? '' : m.label)}</span>`; ml.appendChild(d); return { ...m, el: d }; }); req(); return api; },
      setRoute(list) { route = (list || []).filter(p => isFinite(p[0]) && isFinite(p[1])); req(); return api; },
      fit(pad) {
        pad = pad == null ? 56 : pad; const P = markers.map(m => proj(m.lat, m.lon)); if (!P.length) { req(); return api; }
        if (P.length === 1) { c = P[0]; zoom = Math.min(zoom, 15) < 13 ? 14 : Math.min(zoom, 15); req(); return api; }
        const xs = P.map(p => p[0]), ys = P.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
        c = [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2];
        zoom = Math.max(MINZ, Math.min(16, Math.log2(Math.min((W() - pad * 2) / (w * TILE || 1e-9), (H() - pad * 2) / (h * TILE || 1e-9))))); req(); return api;
      },
      focus(id, z) { const m = markers.find(x => x.id === id); if (!m) return api; sel = id; c = proj(m.lat, m.lon); if (z) zoom = z; req(); return api; },
      select(id) { sel = id; req(); return api; },
      center() { return unproj(c[0], c[1]); }, zoom() { return zoom; },
      destroy() { dead = true; ro && ro.disconnect(); el.innerHTML = ''; }
    };
    req(); return api;
  }
  root.ViazzaMapa = { create, proj, unproj };
})(typeof window !== 'undefined' ? window : globalThis);
