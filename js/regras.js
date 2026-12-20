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

  const API = { wear, dropTime, parseExpense, toMin, toHM };
  root.ViazzaRules = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
