/* Viazza · regras de negócio sem interface (testáveis em Node).
   - wear(): o que vestir e levar, a partir da previsão (ou da estação) e do tipo de passeio
   - dropTime(): novo horário de um item arrastado entre dois outros
   - parseExpense(): "almoço 45.000 ars" -> {v, cur, cat, desc}
   Nada aqui inventa horários, preços ou regras externas: só aplica faixas simples e diz de onde veio a sugestão. */
(function (root) {
  'use strict';
  const has = (s, re) => re.test(String(s || '').toLowerCase());
  const uniq = a => [...new Set(a.filter(Boolean))];

  /* f = {tmax, tmin, pop, uv} da previsão do dia (pode faltar). season = 'inverno'|'verao'|'outono'|'primavera'|''.
     text = título + local + anotações do item. people = {kids:bool, baby:bool} */
  function wear(f, text, opt) {
    opt = opt || {};
    const vista = [], leve = [];
    const fc = f && isFinite(f.tmax);
    const tmax = fc ? f.tmax : ({ inverno: 6, outono: 15, primavera: 17, verao: 24 })[opt.season] ?? 20;
    const tmin = fc && isFinite(f.tmin) ? f.tmin : tmax - 9;
    if (tmax <= 8) vista.push('Casaco pesado', 'Gorro e luvas', 'Segunda pele');
    else if (tmax <= 15) vista.push('Casaco', 'Roupas em camadas');
    else if (tmax <= 22) vista.push('Blusa leve', tmin <= 10 ? 'Casaco para o fim do dia' : '');
    else vista.push('Roupa leve', 'Boné ou chapéu');
    if (fc && f.pop >= 40) leve.push('Capa de chuva ou guarda-chuva');
    if ((fc && f.uv >= 6) || (!fc && opt.season === 'verao')) leve.push('Protetor solar', 'Óculos de sol');

    const t = String(text || '').toLowerCase();
    if (has(t, /trilha|trekking|caminhada|sendero|cerro|mirante|mirador|bosque|cascata|cachoeira|parque|circuito/)) { vista.push('Tênis confortável'); leve.push('Água', 'Lanche'); }
    if (has(t, /navega|barco|catamar|isla |ilha|lancha|boat|kayak|caiaque/)) { vista.push('Corta-vento'); leve.push('Agasalho extra (venta na água)'); }
    if (has(t, /teleférico|teleferico|aerosilla|telesilla|cablecarril|gôndola|gondola/)) leve.push('Casaco (no alto faz mais frio)');
    if (has(t, /neve|nieve|esqui|ski|snow/)) { vista.push('Roupa impermeável'); leve.push('Luvas', 'Óculos de sol'); }
    if (has(t, /praia|playa|beach|piscina|termas/)) leve.push('Roupa de banho', 'Toalha', 'Chinelo');
    if (has(t, /voo|vuelo|flight|aeroporto|aeroparque/)) leve.push('Documentos de todos', 'Casaco para o avião');
    if (has(t, /igreja|iglesia|templo|mesquita|mosque/) || (/catedral/.test(t) && !/cerro catedral/.test(t))) vista.push('Roupa que cubra ombros e joelhos');
    if (opt.kids) leve.push('Lanche e água para as crianças');
    if (opt.baby) leve.push('Carrinho ou canguru', 'Fraldas e lenços');
    return {
      vista: uniq(vista).slice(0, 4), leve: uniq(leve).slice(0, 5),
      fonte: fc ? 'previsão' : (opt.season ? 'estação' : 'geral')
    };
  }

  const toMin = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const toHM = n => { n = Math.max(0, Math.min(23 * 60 + 55, Math.round(n / 5) * 5)); return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };
  /* item solto entre prev e next (horários 'HH:MM' ou vazios). Mantém a ordem visual. */
  function dropTime(prev, next, cur) {
    const p = toMin(prev), n = toMin(next), c = toMin(cur);
    if (p != null && n != null) { if (n - p <= 10) return toHM(p + 5); return toHM(p + Math.round((n - p) / 2 / 15) * 15 || p + 5); }
    if (n != null) return toHM(Math.max(0, n - 60));
    if (p != null) return toHM(Math.min(23 * 60 + 55, p + 60));
    return c != null ? toHM(c) : '';
  }

  const CATRE = [
    ['comida', /almo[cç]o|jantar|caf[eé]|lanche|restaurante|parrilla|pizza|sorvete|helado|chocolate|cerveja|bebida|mercado|supermercado|padaria|comida|brunch|merienda|cena|desayuno/],
    ['transp', /t[aá]xi|uber|cabify|[oô]nibus|bus|remis|gasolina|combust|nafta|estacionamento|ped[aá]gio|metr[oô]|trem|transfer|passagem|carro/],
    ['passeios', /ingresso|entrada|passeio|excurs|tour|teleférico|aerosilla|telesilla|catamar|barco|parque|museu|museo|forfait|ski|esqui/],
    ['hosp', /hotel|hostel|pousada|airbnb|di[aá]ria|hospedagem|apart/],
    ['compras', /compra|loja|tienda|roupa|souvenir|lembran|presente|farm[aá]cia|shopping/]
  ];
  /* cats = [{id,name}] da viagem; loc = moeda local */
  function parseExpense(text, cats, loc) {
    let s = ' ' + String(text || '') + ' ', cur = '', v = NaN;
    const curRe = /(R\$|US\$|U\$|\$|€|\b(?:ars|usd|brl|eur|clp|reais|real|pesos?|d[oó]lares?|euros?)\b)/i;
    const m = /(R\$|US\$|U\$|€)?\s*(\d[\d.,]*)\s*(k|mil)?\s*(\b(?:ars|usd|brl|eur|clp|reais|real|pesos?|d[oó]lares?|euros?)\b)?/i.exec(s);
    if (m) {
      let raw = m[2];
      // 45.000 / 45,000 (milhar) e 45,50 / 45.50 (decimal)
      if (/^\d{1,3}([.,]\d{3})+$/.test(raw)) raw = raw.replace(/[.,]/g, '');
      else raw = raw.replace(/\.(?=\d{3}\b)/g, '').replace(',', '.');
      v = parseFloat(raw) * (m[3] ? 1000 : 1);
      const c = (m[1] || m[4] || (curRe.exec(s) || [])[1] || '').toLowerCase();
      cur = /r\$|brl|reais|real/.test(c) ? 'BRL' : /us|d[oó]lar/.test(c) ? 'USD' : /€|eur/.test(c) ? 'EUR' : /ars|peso|clp/.test(c) ? (loc || 'ARS') : '';
      s = s.replace(m[0], ' ');
    }
    s = s.replace(curRe, ' ').replace(/\s+/g, ' ').trim();
    const low = s.toLowerCase();
    let cat = '';
    for (const [id, re] of CATRE) if (re.test(low)) { cat = id; break; }
    const ids = (cats || []).map(c => c.id);
    if (cat && ids.length && !ids.includes(cat)) cat = ids.find(i => i.startsWith(cat.slice(0, 4))) || '';
    return { v, cur, cat, desc: s ? s.charAt(0).toUpperCase() + s.slice(1) : '' };
  }


  /* ---------- inteligência da viagem ---------- */
  const km = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dl = r(b.lat - a.lat), dn = r(b.lon - a.lon); const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  const absMin = i => Date.parse(i.date + 'T' + (i.time || '00:00') + ':00Z') / 6e4;
  const OUTDOOR = /\b(trilha|trekking|caminhada|cerro|mirante|mirador|bosque|cascata|cachoeira|parque|praia|playa|navega\w*|barco|catamar\w*|isla|ilha|teleférico|teleferico|aerosilla|telesilla|circuito|cabalgata|rafting|kayak|caiaque|esqui|ski)\b/;
  const fmt = m => m < 60 ? `${Math.round(m)} min` : `${Math.floor(m / 60)}h${m % 60 ? String(Math.round(m % 60)).padStart(2, '0') : ''}`;
  /* items: [{id,date,time,dur,type,title,code,status,done,lat,lon,place}]
     o: {start,end, wx:{date:{pop}}, budget:[{name,budget,spent}], now:'YYYY-MM-DD'} */
  function analyze(items, o) {
    o = o || {}; const out = [], T = items.filter(i => i.date && !i.del).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
    const timed = T.filter(i => i.time && !['note', 'doc', 'home'].includes(i.type));
    for (let k = 0; k < timed.length - 1; k++) {
      const a = timed[k], b = timed[k + 1]; if (a.date !== b.date) continue;
      const gap = absMin(b) - absMin(a), dur = +a.dur || (a.type === 'stay' ? 0 : 60);
      if (a.type !== 'stay' && b.type !== 'stay' && gap < dur) out.push({ lvl: 'alta', kind: 'conflito', ids: [a.id, b.id], date: a.date, tt: `Horários se sobrepõem: ${a.time} e ${b.time}`, dd: `“${a.title}” ${a.dur ? 'dura ' + fmt(dur) : 'deve levar cerca de 1h (estimativa)'} e “${b.title}” começa ${gap <= 0 ? 'no mesmo horário' : fmt(gap) + ' depois'}.` });
      else if (a.type === 'flight' && gap < 150 && ['car', 'transfer', 'activity', 'food'].includes(b.type) && !/pouso|chegada|desembarque|aterriss|llegada/i.test(b.title)) out.push({ lvl: 'media', kind: 'voo', ids: [a.id, b.id], date: a.date, tt: `Pouco tempo depois do voo das ${a.time}`, dd: `“${b.title}” está ${fmt(gap)} depois do horário do voo. Confira o horário de chegada e o tempo de desembarque.` });
      else if (a.lat != null && b.lat != null && a.type !== 'flight') { const d = km(a, b); if (d > 25 && gap - dur < Math.max(45, d * 1.2)) out.push({ lvl: 'media', kind: 'distancia', ids: [a.id, b.id], date: a.date, tt: `Deslocamento apertado: ${Math.round(d)} km em linha reta`, dd: `Entre “${a.title}” e “${b.title}” há ${fmt(Math.max(0, gap - dur))} livres. Veja o tempo real no mapa.` }); }
    }
    T.filter(i => i.status === 'pend' && !i.done).forEach(i => out.push({ lvl: 'media', kind: 'pendente', ids: [i.id], date: i.date, tt: `Pendente: ${i.title}`, dd: 'Confirme ou resolva esta reserva antes da viagem.' }));
    T.filter(i => !i.code && (i.type === 'flight' || (['stay', 'car'].includes(i.type) && i.status === 'ok'))).forEach(i => out.push({ lvl: 'info', kind: 'semcodigo', ids: [i.id], date: i.date, tt: `Sem código: ${i.title}`, dd: 'Guarde o localizador ou o número da reserva para achar rápido na Carteira.' }));
    if (o.start && o.end) { const st = T.filter(i => i.type === 'stay'); if (st.length && st[0].date > o.start) out.push({ lvl: 'info', kind: 'hospedagem', ids: [st[0].id], date: o.start, tt: `Sem hospedagem registrada até ${st[0].date.slice(8, 10)}/${st[0].date.slice(5, 7)}`, dd: 'A primeira hospedagem começa depois do início da viagem. Se for intencional (voo noturno, casa de amigos), ignore.' }); }
    const wx = o.wx || {}; Object.keys(wx).forEach(d => { const w = wx[d]; if (!w || w.pop < 60) return; const act = T.filter(i => i.date === d && !i.done && ['activity', 'food'].includes(i.type) && OUTDOOR.test((i.title + ' ' + (i.place || '')).toLowerCase())); if (act.length) out.push({ lvl: 'media', kind: 'chuva', ids: act.map(i => i.id), date: d, tt: `Chuva prevista (${w.pop}%) em dia de passeio ao ar livre`, dd: `${act.map(i => i.title).join(', ')}. Tenha um plano B ou leve capa de chuva.` }); });
    (o.budget || []).forEach(c => { if (c.budget > 0 && c.spent > c.budget) out.push({ lvl: 'media', kind: 'orcamento', ids: [], date: '', tt: `${c.name} acima do orçamento`, dd: `Gasto ${Math.round(c.spent / c.budget * 100)}% do previsto.` }); });
    const rank = { alta: 0, media: 1, info: 2 }; return out.sort((a, b) => rank[a.lvl] - rank[b.lvl] || (a.date || '').localeCompare(b.date || ''));
  }
  /* índice de preparação, ponderado. x = {items, checks:{done,total}, docs, persons, na:[keys]} */
  function prep(x) {
    const I = (x.items || []).filter(i => !i.del), na = new Set(x.na || []), has = re => I.some(i => re.test((i.title + ' ' + (i.note || '')).toLowerCase()));
    const fl = I.filter(i => i.type === 'flight'), st = I.filter(i => i.type === 'stay'), pend = I.filter(i => i.status === 'pend' && !i.done).length;
    const P = [
      { k: 'voos', n: 'Passagens', w: 3, v: fl.length ? fl.filter(i => i.code && i.status !== 'pend').length / fl.length : 0, dd: fl.length ? `${fl.filter(i => i.code).length} de ${fl.length} com código` : 'Nenhum voo registrado' },
      { k: 'hosp', n: 'Hospedagem', w: 3, v: st.length ? st.filter(i => i.status !== 'pend').length / st.length : 0, dd: st.length ? `${st.length} reserva(s)` : 'Nenhuma hospedagem registrada' },
      { k: 'docs', n: 'Documentos', w: 3, v: x.persons ? Math.min(1, (x.docs || 0) / x.persons) : (x.docs ? 1 : 0), dd: x.persons ? `${Math.min(x.docs || 0, x.persons)} de ${x.persons} viajantes com documento no cofre` : (x.docs ? 'Documentos no cofre' : 'Nenhum documento no cofre') },
      { k: 'seguro', n: 'Seguro viagem', w: 2, v: has(/seguro|assist[eê]ncia|insurance|assist card/) || (x.docTypes || []).some(t => /seguro/i.test(t)) ? 1 : 0, dd: 'Apólice ou voucher do seguro registrado' },
      { k: 'transp', n: 'Transporte no destino', w: 1, v: I.some(i => i.type === 'car' || i.type === 'transfer') ? 1 : 0, dd: 'Carro, transfer ou outro transporte' },
      { k: 'passeios', n: 'Passeios', w: 1, v: I.some(i => i.type === 'activity') ? 1 : 0, dd: 'Pelo menos um passeio no roteiro' },
      { k: 'malas', n: 'Malas', w: 2, v: x.checks && x.checks.total ? x.checks.done / x.checks.total : 0, dd: x.checks && x.checks.total ? `${x.checks.done} de ${x.checks.total} itens prontos` : 'Nenhuma lista de mala' },
      { k: 'pend', n: 'Pendências', w: 2, v: pend ? Math.max(0, 1 - pend / 4) : 1, dd: pend ? `${pend} pendente(s)` : 'Nada pendente' }
    ].map(p => ({ ...p, na: na.has(p.k) }));
    const A = P.filter(p => !p.na), W = A.reduce((s, p) => s + p.w, 0);
    return { pct: W ? Math.round(A.reduce((s, p) => s + p.w * p.v, 0) / W * 100) : 100, parts: P };
  }

  const API = { wear, dropTime, parseExpense, toMin, toHM, km, analyze, prep };
  root.ViazzaRules = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
