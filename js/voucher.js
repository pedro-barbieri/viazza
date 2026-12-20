/* VIAZZA — leitor de vouchers.
   Recebe o texto de um voucher (PDF, foto lida por OCR ou e-mail colado) e devolve
   itens sugeridos: voos, hospedagem, carro ou passeio. O usuário sempre revisa antes de salvar. */
(function (root) {
  'use strict';
  const strip = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const pad = n => String(n).padStart(2, '0');
  const MON = { jan: 1, ene: 1, fev: 2, feb: 2, mar: 3, abr: 4, apr: 4, mai: 5, may: 5, jun: 6, jul: 7, ago: 8, aug: 8, set: 9, sep: 9, out: 10, oct: 10, nov: 11, dez: 12, dec: 12, dic: 12 };
  const monOf = w => { const k = strip(w).toLowerCase().slice(0, 3); return MON[k] || 0; };
  const MONWORD = '(jan(?:eiro|uary)?|fev(?:ereiro)?|feb(?:rero|ruary)?|mar(?:co|ço|zo|ch)?|abr(?:il)?|apr(?:il)?|mai(?:o)?|may(?:o)?|jun(?:ho|io|e)?|jul(?:ho|io|y)?|ago(?:sto)?|aug(?:ust)?|set(?:embro|iembre)?|sep(?:tiembre|tember)?|out(?:ubro)?|oct(?:ubre|ober)?|nov(?:embro|iembre|ember)?|dez(?:embro)?|dec(?:ember)?|dic(?:iembre)?|ene(?:ro)?)';

  // ---------- aeroportos (código IATA → cidade) ----------
  const AIRPORTS = {
    GRU: 'São Paulo (Guarulhos)', CGH: 'São Paulo (Congonhas)', VCP: 'Campinas (Viracopos)', GIG: 'Rio (Galeão)', SDU: 'Rio (Santos Dumont)', BSB: 'Brasília', CNF: 'Belo Horizonte (Confins)', PLU: 'Belo Horizonte (Pampulha)',
    VIX: 'Vitória', SSA: 'Salvador', REC: 'Recife', FOR: 'Fortaleza', NAT: 'Natal', MCZ: 'Maceió', AJU: 'Aracaju', JPA: 'João Pessoa', BEL: 'Belém', MAO: 'Manaus', SLZ: 'São Luís', THE: 'Teresina',
    POA: 'Porto Alegre', CWB: 'Curitiba', FLN: 'Florianópolis', NVT: 'Navegantes', IGU: 'Foz do Iguaçu', CGB: 'Cuiabá', CGR: 'Campo Grande', GYN: 'Goiânia', PMW: 'Palmas', BPS: 'Porto Seguro', IOS: 'Ilhéus',
    FEN: 'Fernando de Noronha', JDO: 'Juazeiro do Norte', UDI: 'Uberlândia', RAO: 'Ribeirão Preto', LDB: 'Londrina', MGF: 'Maringá', JOI: 'Joinville', XAP: 'Chapecó', CAC: 'Cascavel', IMP: 'Imperatriz', MCP: 'Macapá', PVH: 'Porto Velho', RBR: 'Rio Branco', BVB: 'Boa Vista', STM: 'Santarém', CXJ: 'Caxias do Sul', JJD: 'Jericoacoara',
    EZE: 'Buenos Aires (Ezeiza)', AEP: 'Buenos Aires (Aeroparque)', BRC: 'Bariloche', COR: 'Córdoba', MDZ: 'Mendoza', USH: 'Ushuaia', FTE: 'El Calafate', IGR: 'Puerto Iguazú', SLA: 'Salta', CPC: 'San Martín de los Andes', NQN: 'Neuquén', MDQ: 'Mar del Plata', ROS: 'Rosário', TUC: 'Tucumán', REL: 'Trelew', PMY: 'Puerto Madryn', CRD: 'Comodoro Rivadavia',
    SCL: 'Santiago', PUQ: 'Punta Arenas', PMC: 'Puerto Montt', CJC: 'Calama', MVD: 'Montevidéu', PDP: 'Punta del Este', ASU: 'Assunção', LIM: 'Lima', CUZ: 'Cusco', BOG: 'Bogotá', MDE: 'Medellín', CTG: 'Cartagena', ADZ: 'San Andrés', UIO: 'Quito', GYE: 'Guayaquil', LPB: 'La Paz', VVI: 'Santa Cruz', UYU: 'Uyuni', PTY: 'Cidade do Panamá', SJO: 'San José',
    CUN: 'Cancún', MEX: 'Cidade do México', PUJ: 'Punta Cana', SDQ: 'Santo Domingo', HAV: 'Havana', AUA: 'Aruba', CUR: 'Curaçao', MBJ: 'Montego Bay', SJU: 'San Juan',
    MIA: 'Miami', MCO: 'Orlando', FLL: 'Fort Lauderdale', JFK: 'Nova York (JFK)', EWR: 'Nova York (Newark)', LGA: 'Nova York (LaGuardia)', BOS: 'Boston', IAD: 'Washington', ATL: 'Atlanta', ORD: 'Chicago', DFW: 'Dallas', IAH: 'Houston', LAX: 'Los Angeles', SFO: 'São Francisco', LAS: 'Las Vegas', SEA: 'Seattle', DEN: 'Denver', YYZ: 'Toronto', YUL: 'Montreal', YVR: 'Vancouver',
    LIS: 'Lisboa', OPO: 'Porto', FAO: 'Faro', FNC: 'Funchal', MAD: 'Madri', BCN: 'Barcelona', AGP: 'Málaga', SVQ: 'Sevilha', PMI: 'Palma de Maiorca', CDG: 'Paris (Charles de Gaulle)', ORY: 'Paris (Orly)', NCE: 'Nice', LHR: 'Londres (Heathrow)', LGW: 'Londres (Gatwick)', STN: 'Londres (Stansted)', DUB: 'Dublin', EDI: 'Edimburgo',
    AMS: 'Amsterdã', BRU: 'Bruxelas', FRA: 'Frankfurt', MUC: 'Munique', BER: 'Berlim', ZRH: 'Zurique', GVA: 'Genebra', VIE: 'Viena', PRG: 'Praga', BUD: 'Budapeste', WAW: 'Varsóvia', CPH: 'Copenhague', ARN: 'Estocolmo', OSL: 'Oslo', HEL: 'Helsinque', KEF: 'Reykjavík',
    FCO: 'Roma (Fiumicino)', CIA: 'Roma (Ciampino)', MXP: 'Milão (Malpensa)', LIN: 'Milão (Linate)', VCE: 'Veneza', FLR: 'Florença', NAP: 'Nápoles', BLQ: 'Bolonha', ATH: 'Atenas', JTR: 'Santorini', JMK: 'Míconos', IST: 'Istambul', SAW: 'Istambul (Sabiha)',
    DXB: 'Dubai', AUH: 'Abu Dhabi', DOH: 'Doha', CAI: 'Cairo', RAK: 'Marrakech', CMN: 'Casablanca', JNB: 'Joanesburgo', CPT: 'Cidade do Cabo', ADD: 'Adis Abeba', TLV: 'Tel Aviv',
    NRT: 'Tóquio (Narita)', HND: 'Tóquio (Haneda)', KIX: 'Osaka', ICN: 'Seul', PEK: 'Pequim', PVG: 'Xangai', HKG: 'Hong Kong', SIN: 'Singapura', BKK: 'Bangkok', HKT: 'Phuket', DPS: 'Bali', KUL: 'Kuala Lumpur', DEL: 'Nova Délhi', BOM: 'Mumbai', MLE: 'Malé', SYD: 'Sydney', MEL: 'Melbourne', AKL: 'Auckland'
  };
  const AIRLINES = { LA: 'LATAM', JJ: 'LATAM', G3: 'GOL', AD: 'Azul', AR: 'Aerolíneas Argentinas', H2: 'SKY', JA: 'JetSMART', WJ: 'JetSMART', FO: 'Flybondi', TP: 'TAP', AA: 'American', UA: 'United', DL: 'Delta', AF: 'Air France', KL: 'KLM', IB: 'Iberia', UX: 'Air Europa', CM: 'Copa', AV: 'Avianca', LH: 'Lufthansa', BA: 'British Airways', EK: 'Emirates', QR: 'Qatar', TK: 'Turkish', AM: 'Aeroméxico', LX: 'Swiss', AZ: 'ITA', AC: 'Air Canada', B6: 'JetBlue', WN: 'Southwest', VY: 'Vueling', FR: 'Ryanair', U2: 'easyJet', ET: 'Ethiopian', SA: 'South African', EY: 'Etihad', O6: 'Avianca Brasil', '2Z': 'Voepass', DM: 'Arajet', Z8: 'Amaszonas', P5: 'Wingo', XL: 'LATAM Equador', LP: 'LATAM Peru', '4M': 'LATAM Argentina', JL: 'JAL', NH: 'ANA', SQ: 'Singapore', CX: 'Cathay', KE: 'Korean', NZ: 'Air New Zealand', QF: 'Qantas', NK: 'Spirit', F9: 'Frontier', TO: 'Transavia', EI: 'Aer Lingus', SN: 'Brussels', OS: 'Austrian', AY: 'Finnair', SK: 'SAS', TG: 'Thai', MS: 'EgyptAir', AT: 'Royal Air Maroc', '5Z': 'CemAir' };
  const AIRLINE_RE = new RegExp('(?:^|[^A-Z0-9])(' + Object.keys(AIRLINES).join('|') + ')\\s?-?\\s?(\\d{2,4})(?![\\d/:.,])', 'g');
  const IATA_RE = /\b([A-Z]{3})\b/g;
  const CAR_CO = ['Localiza', 'Movida', 'Unidas', 'Hertz', 'Avis', 'Budget', 'Europcar', 'Sixt', 'Enterprise', 'Alamo', 'National', 'Thrifty', 'Dollar', 'Foco', 'Rentcars', 'DiscoverCars', 'Discover Cars', 'Rentalcars', 'Mex Rent a Car', 'Hertz', 'Invernalia', 'Descubrir Patagonia'];

  // ---------- datas e horas ----------
  function findDates(text, refYear) {
    const out = []; const T = text;
    const push = (i, len, y, m, d, sure) => { if (m < 1 || m > 12 || d < 1 || d > 31) return; out.push({ i, len, y, m, d, sure }); };
    let r;
    const reISO = /\b(20\d{2})-(\d{2})-(\d{2})\b/g; while ((r = reISO.exec(T))) push(r.index, r[0].length, +r[1], +r[2], +r[3], 1);
    const reNum = /\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4}|\d{2})\b/g; while ((r = reNum.exec(T))) { let y = +r[3]; if (y < 100) y += 2000; push(r.index, r[0].length, y, +r[2], +r[1], 1); }
    const reTxt = new RegExp('\\b(\\d{1,2})\\s*(?:de\\s+|\\.|-)?\\s*' + MONWORD + '\\.?(?:\\s*(?:de\\s+|-|,)?\\s*(\\d{4}|\\d{2})(?![:hH\\d]))?', 'gi');
    while ((r = reTxt.exec(T))) { let y = r[3] ? +r[3] : 0; if (y && y < 100) y += 2000; push(r.index, r[0].length, y || refYear, monOf(r[2]), +r[1], y ? 1 : 0); }
    const reEn = new RegExp('\\b' + MONWORD + '\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b', 'gi');
    while ((r = reEn.exec(T))) push(r.index, r[0].length, +r[3], monOf(r[1]), +r[2], 1);
    const reShort = /(?<![\d\/.\-])(\d{1,2})\/(\d{1,2})(?![\d\/])/g; while ((r = reShort.exec(T))) push(r.index, r[0].length, refYear, +r[2], +r[1], 0);
    // remove sobreposições (fica a mais longa)
    out.sort((a, b) => a.i - b.i || b.len - a.len);
    const res = []; let end = -1; for (const x of out) { if (x.i >= end) { res.push(x); end = x.i + x.len; } }
    return res.map(x => ({ ...x, iso: `${x.y}-${pad(x.m)}-${pad(x.d)}` }));
  }
  function findTimes(text) {
    const out = []; let r; const re = /(?<![\d:\/.,])([01]?\d|2[0-3])\s?(?::|h|H)\s?([0-5]\d)(?!\d)(\s?(?:am|pm|AM|PM))?/g;
    while ((r = re.exec(text))) { let h = +r[1]; const ap = (r[3] || '').trim().toLowerCase(); if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; out.push({ i: r.index, len: r[0].length, v: `${pad(h)}:${r[2]}` }); }
    return out;
  }
  const after = (arr, i, max = 400) => arr.find(x => x.i >= i && x.i - i <= max);
  const nearest = (arr, i, max = 300) => { let b = null, bd = 1e9; for (const x of arr) { const d = Math.abs(x.i - i); if (d < bd && d <= max) { bd = d; b = x; } } return b; };

  // ---------- código da reserva ----------
  const STOP = new Set(['CONFIRMADA', 'CONFIRMADO', 'CONFIRMED', 'RESERVA', 'BOOKING', 'NUMERO', 'NUMBER', 'CODIGO', 'PASSAGEIRO', 'PASSENGER', 'TICKET', 'BILHETE', 'STATUS', 'VOUCHER', 'HOTEL', 'CHECKIN', 'EMITIDO', 'ISSUED', 'ECONOMY', 'ECONOMICA', 'TARIFA', 'ADULTO', 'ADULT']);
  function findCode(text) {
    const re = /(localizador|c[oó]digo\s+(?:da\s+|de\s+)?(?:reserva|confirma[cç][aã]o)|n[uú]mero\s+(?:da\s+|de\s+)?(?:reserva|confirma[cç][aã]o)|record\s+locator|booking\s+(?:reference|code|number|id)|confirmation\s+(?:number|code|#)|reservation\s+(?:number|code)|n[ºo°.]?\s*(?:da\s+)?reserva|c[oó]digo\s+de\s+reserva|pnr|reserva|confirma[cç][aã]o|confirmaci[oó]n|booking|localizador)(?:\s*\([^)]{0,12}\))?\s*(?:n[ºo°.]|#|:|-|\s)*\s*([A-Z0-9][A-Z0-9.\-]{3,18})/gi;
    let r; const cands = [];
    while ((r = re.exec(text))) { const c = r[2].replace(/[.\-]+$/, ''); if (c.length < 5) continue; const up = c.toUpperCase(); if (STOP.has(strip(up))) continue; if (!/\d/.test(c) && !(c === up && c.length >= 5 && c.length <= 8)) continue; cands.push(up); }
    return cands[0] || '';
  }
  // ---------- linhas úteis ----------
  const lines = text => text.split(/\n+/).map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  function addressIn(text) {
    const L = lines(text); const re = /\b(rua|r\.|av\.|avenida|alameda|rodovia|estrada|travessa|calle|av\b|avda|street|st\.|road|rd\.|boulevard|blvd|ruta|camino|pra[cç]a|plaza|km\s?\d)/i;
    const l = L.find(x => re.test(x) && x.length < 140 && /\d/.test(x)); return l ? l.replace(/^(endere[cç]o|address|direcci[oó]n)\s*:?\s*/i, '') : '';
  }

  // ---------- tipos ----------
  function parseFlights(T, ctx) {
    const hits = []; let r; AIRLINE_RE.lastIndex = 0;
    while ((r = AIRLINE_RE.exec(T))) { const i = r.index + (r[0].length - r[0].replace(/^[^A-Z0-9]/, '').length); if (+r[2] < 10 && r[2].length < 3) continue; hits.push({ al: r[1], num: r[2], i }); }
    const dates = findDates(T, ctx.year), times = findTimes(T);
    const segs = hits.map((h, k) => {
      const prev = k ? hits[k - 1].i : 0, next = k + 1 < hits.length ? hits[k + 1].i : T.length;
      const ls = T.lastIndexOf('\n', h.i) + 1, le = (T.indexOf('\n', h.i) + 1 || T.length + 1) - 1;
      // data: mesma linha > última antes (após o voo anterior) > primeira depois (antes do próximo)
      const inLine = dates.filter(d => d.i >= ls && d.i < le);
      const before = dates.filter(d => d.i < ls && d.i >= prev).pop();
      const aft = dates.find(d => d.i > le && d.i < next);
      const d = inLine[0] || before || aft;
      const regEnd = Math.min(next, le + 160); const reg = T.slice(h.i, regEnd);
      const tms = times.filter(t => t.i > h.i && t.i < regEnd && !(d && t.i >= d.i && t.i < d.i + d.len));
      const aps = []; let a; IATA_RE.lastIndex = 0; const regA = T.slice(ls, regEnd); while ((a = IATA_RE.exec(regA))) if (AIRPORTS[a[1]] && !aps.includes(a[1])) aps.push(a[1]);
      const nd = tms[1] && /^\s*\(?\+\s?1/.test(T.slice(tms[1].i + tms[1].len, tms[1].i + tms[1].len + 6));
      return { ...h, date: d && d.iso, sure: d && d.sure, dep: tms[0] && tms[0].v, arr: tms[1] && (tms[1].v + (nd ? ' do dia seguinte' : '')), from: aps[0], to: aps[1] };
    });
    const seen = new Set();
    return segs.filter(s => { const k = s.al + s.num + (s.date || ''); if (seen.has(k)) return false; seen.add(k); return true; }).map(s => {
      const route = s.from && s.to ? `${AIRPORTS[s.from]} → ${AIRPORTS[s.to]}` : '';
      return { ys: s.sure, type: 'flight', title: `Voo ${s.al} ${s.num}${route ? ' · ' + route : ''}`, date: s.date || '', time: s.dep || '', place: s.from ? `Aeroporto ${AIRPORTS[s.from]} (${s.from})` : '', code: ctx.code, crit: 1, status: 'ok',
        note: [AIRLINES[s.al], s.arr && s.to ? `Chegada ${s.arr} em ${AIRPORTS[s.to]}` : s.arr ? `Chegada ${s.arr}` : ''].filter(Boolean).join(' · ') };
    });
  }
  function labelled(T, re, dates, times) {
    const m = re.exec(T); if (!m) return null; const i = m.index + m[0].length;
    const d = after(dates, i, 140); const t = after(times, i, d ? (d.i - i) + 60 : 120);
    return { date: d && d.iso, time: t && t.v, ys: d && d.sure };
  }
  const BRANDS = /^(airbnb|booking(\.com)?|expedia|hoteis\.com|hotels\.com|decolar|despegar|trivago|agoda|vrbo|123milhas|maxmilhas|cvc)$/i;
  function stayName(T) {
    const m = /\b(Hotel|Pousada|Hostel|Hostal|Resort|Posada|Apart\s?[Hh]otel|Lodge|Inn|Caba[ñn]as|Hospedaria)\s+((?:[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9][\wÀ-ÿ'’&.\-]*\s?){1,5})/.exec(T);
    if (m) return (m[1] + ' ' + m[2]).trim();
    const lab = /(?:hospedagem|acomoda[cç][aã]o|propriedade|alojamiento|property|estabelecimento)\s*:\s*(.{3,60})/i.exec(T); if (lab) return lab[1].trim();
    const L = lines(T); const re = /\b(hotel|pousada|hostel|hostal|resort|inn|su[ií]tes?|lodge|posada|caba[ñn]as?|apart(?:hotel|amento|ments?)?|departamento|flat|chal[eé]|casa|loft|est[uú]dio|studio|quarto)\b/i;
    const bad = /(check|reserva|confirma|pol[ií]tica|cancel|pagamento|payment|total|imposto|taxa|obrigad|thank|voucher|e-?mail|telefone|phone|www\.|http|@)/i;
    const c = L.find(l => re.test(l) && !bad.test(l) && !BRANDS.test(l) && l.length >= 6 && l.length <= 80);
    return c || '';
  }
  function parseStay(T, ctx) {
    const dates = findDates(T, ctx.year), times = findTimes(T);
    const ci = labelled(T, /(check-?\s?in|entrada|chegada|llegada|arrival|in[ií]cio da estadia)/i, dates, times) || {};
    const co = labelled(T, /(check-?\s?out|sa[ií]da|salida|departure|partida)/i, dates, times) || {};
    if (!ci.date && dates[0]) { ci.date = dates[0].iso; ci.ys = dates[0].sure; } if (!co.date && dates[1]) { co.date = dates[1].iso; co.ys = dates[1].sure; }
    const name = stayName(T) || 'Hospedagem'; const addr = addressIn(T);
    const out = [{ ys: ci.ys, type: 'stay', title: `Check-in: ${name}`, date: ci.date || '', time: ci.time || '', place: addr, code: ctx.code, crit: 0, status: 'ok', note: co.date ? `Check-out em ${co.date.split('-').reverse().slice(0, 2).join('/')}${co.time ? ' até ' + co.time : ''}` : '' }];
    if (co.date) out.push({ ys: co.ys, type: 'stay', title: `Check-out: ${name}`, date: co.date, time: co.time || '', place: addr, code: ctx.code, crit: 0, status: 'ok', note: '' });
    return out;
  }
  function parseCar(T, ctx) {
    const dates = findDates(T, ctx.year), times = findTimes(T);
    const co = CAR_CO.find(c => new RegExp('\\b' + c.replace(/ /g, '\\s?') + '\\b', 'i').test(T)) || 'Locadora';
    const pu = labelled(T, /(retirada|retirar|pick-?\s?up|recogida|retiro|entrega do ve[ií]culo)/i, dates, times) || {};
    const dr = labelled(T, /(devolu[cç][aã]o|devolver|drop-?\s?off|return|devoluci[oó]n)/i, dates, times) || {};
    if (!pu.date && dates[0]) { pu.date = dates[0].iso; pu.ys = dates[0].sure; } if (!dr.date && dates[1]) { dr.date = dates[1].iso; dr.ys = dates[1].sure; }
    let addr = addressIn(T); if (!addr) { const lm = /(?:retirada|retiro|pick-?\s?up|recogida)[^\n]*?\s[-–]\s([^\n]{4,90})/i.exec(T); if (lm) addr = lm[1].trim(); }
    const model = (/(?:grupo|categoria|categoría|modelo|ve[ií]culo|vehicle)\s*:\s*([^\n]{2,40})/i.exec(T) || [])[1] || '';
    const out = [{ ys: pu.ys, type: 'car', title: `Retirar carro · ${co}`, date: pu.date || '', time: pu.time || '', place: addr, code: ctx.code, crit: 1, status: 'ok', note: model ? 'Veículo: ' + model.trim() : '' }];
    if (dr.date) out.push({ ys: dr.ys, type: 'car', title: `Devolver carro · ${co}`, date: dr.date, time: dr.time || '', place: addr, code: ctx.code, crit: 1, status: 'ok', note: '' });
    return out;
  }
  function parseGeneric(T, ctx) {
    const dates = findDates(T, ctx.year), times = findTimes(T);
    const L = lines(T).filter(l => l.length > 4 && l.length < 80 && !/(voucher|confirma|reserva|e-?mail|www|http|@|obrigad|thank)/i.test(l) && !BRANDS.test(l));
    const title = L.find(l => /(excurs|passeio|tour|ingresso|entrada|ticket|visita|traslado|transfer|parque|museu|museo|show|jantar|restaurante|aula|degusta|navega|cerro|trilha)/i.test(l)) || L[0] || 'Reserva importada';
    const lab = labelled(T, /(data|fecha|date|dia|quando)\s*:/i, dates, times);
    const d = lab && lab.date ? { iso: lab.date, sure: lab.ys } : dates[0] ? dates[0] : null;
    let time = lab && lab.time; if (!time) { const ht = /(hora|horário|horario|time|sa[ií]da)\s*:\s*([0-2]?\d[:h][0-5]\d)/i.exec(T); if (ht) time = ht[2].replace('h', ':').padStart(5, '0'); }
    if (!time && dates[0]) { const t = after(times, dates[0].i, 120); time = t && t.v; }
    const meet = /(ponto de encontro|punto de encuentro|meeting point|local|endere[cç]o|direcci[oó]n|lugar)\s*:\s*([^\n]{3,100})/i.exec(T);
    const type = /(traslado|transfer|shuttle)/i.test(T) && !/(excurs|passeio|tour)/i.test(title) ? 'transfer' : /restaurante|jantar|almo[cç]o|mesa para|restaurant|dinner|lunch|cena/i.test(T) ? 'food' : 'activity';
    return [{ ys: d && d.sure, type, title, date: d ? d.iso : '', time: time || '', place: meet ? meet[2].trim() : addressIn(T), code: ctx.code, crit: 0, status: 'ok', note: (/(\d+)\s*(pessoas|personas|people|adultos|participantes)/i.exec(T) || [''])[0] }];
  }
  function detect(T) {
    const s = strip(T).toLowerCase(); const score = { flight: 0, stay: 0, car: 0, other: 0 };
    if (/(voo|vuelo|flight|embarque|boarding|e-?ticket|bilhete eletronico|cartao de embarque|tarjeta de embarque|record locator|aeroporto|aeropuerto|airport|companhia aerea|aerolinea|airline)/.test(s)) score.flight += 2;
    if (/(excursao|excursion|passeio|tour|ingresso|traslado|transfer|punto de encuentro|ponto de encontro)/.test(s)) score.other = 3;
    AIRLINE_RE.lastIndex = 0; if (AIRLINE_RE.test(T)) score.flight += 2;
    if (/(check-?\s?out|hospedagem|hotel|pousada|hostel|diaria|noite|nights?|noches?|quarto|habitacion|room|apartamento|airbnb|booking\.com|acomodacao|alojamiento)/.test(s)) score.stay += 2;
    if (/check-?\s?out/.test(s)) score.stay += 2;
    if (/(locadora|aluguel de (carro|veiculo)|rent a car|car rental|alquiler de auto|retirada|devolucao do veiculo|pick-?\s?up|drop-?\s?off|franquia|seguro do veiculo|motorista principal)/.test(s)) score.car += 3;
    if (CAR_CO.some(c => s.includes(strip(c).toLowerCase()))) score.car += 2;
    const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
    return best[1] >= 2 ? best[0] : 'other';
  }

  function parse(text, opts = {}) {
    const T = String(text || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\u00a0/g, ' ');
    const year = opts.year || new Date().getFullYear();
    const ctx = { year, code: findCode(T) };
    const kind = detect(T); let items = [];
    if (kind === 'flight') items = parseFlights(T, ctx);
    if (kind === 'stay' || (kind === 'flight' && !items.length && /check-?in/i.test(T))) items = parseStay(T, ctx);
    if (kind === 'car') items = parseCar(T, ctx);
    if (!items.length) items = parseGeneric(T, ctx);
    // ano: se o voucher não trouxe o ano, aproxima da viagem
    if (opts.start) items.forEach(it => { if (!it.date || it.ys) return; const [y, m, d] = it.date.split('-').map(Number); const cand = [y - 1, y, y + 1].map(Y => `${Y}-${pad(m)}-${pad(d)}`); const ref = Date.parse(opts.start); it.date = cand.sort((a, b) => Math.abs(Date.parse(a) - ref) - Math.abs(Date.parse(b) - ref))[0]; });
    items.forEach(it => delete it.ys);
    return { kind, code: ctx.code, items };
  }
  const api = { parse, findDates, findTimes, findCode, detect, AIRPORTS, AIRLINES };
  if (typeof module !== 'undefined') module.exports = api; else root.ViazzaVoucher = api;
})(typeof window !== 'undefined' ? window : globalThis);
