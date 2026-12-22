// Testes das regras de negócio (sem navegador)
const R = require('../js/regras.js'); let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// o que vestir e levar
let w = R.wear({ tmax: 6, tmin: -2, pop: 70, uv: 2 }, 'Cerro Catedral teleférico', { season: 'inverno', kids: true });
ok(w.vista.includes('Casaco pesado') && w.leve.includes('Capa de chuva ou guarda-chuva') && w.fonte === 'previsão', 'frio e chuva pela previsão');
ok(w.leve.some(x => /Casaco \(no alto/.test(x)) && w.leve.some(x => /crianças/.test(x)), 'teleférico e crianças');
w = R.wear(null, 'Navegação Isla Victoria', { season: 'verao' });
ok(w.fonte === 'estação' && w.vista.includes('Corta-vento') && w.leve.includes('Protetor solar'), 'sem previsão usa a estação; barco pede corta-vento');
w = R.wear({ tmax: 28, tmin: 18, pop: 0, uv: 9 }, 'Praia do Forte', {});
ok(w.vista.includes('Roupa leve') && w.leve.includes('Roupa de banho') && w.leve.includes('Protetor solar'), 'praia no calor');
ok(R.wear({ tmax: 20, tmin: 5, pop: 0, uv: 1 }, '', {}).vista.includes('Casaco para o fim do dia'), 'noite fria em dia ameno');
// novo horário ao arrastar
ok(R.dropTime('09:00', '12:00') === '10:30', 'entre 09:00 e 12:00 vai para 10:30');
ok(R.dropTime('', '08:00') === '07:00', 'antes do primeiro: 1h antes');
ok(R.dropTime('21:30', '') === '22:30', 'depois do último: 1h depois');
ok(R.dropTime('10:00', '10:05') === '10:05', 'intervalo curto: 5 min depois do anterior');
ok(R.dropTime('', '00:20') === '00:00', 'não passa da meia-noite para trás');
ok(R.dropTime('23:30', '') === '23:55', 'não passa de 23:55');
// gastos escritos
const cats = [{ id: 'comida' }, { id: 'transp' }, { id: 'passeios' }, { id: 'compras' }, { id: 'hosp' }, { id: 'outros' }];
let e = R.parseExpense('almoço 45.000 pesos', cats, 'ARS');
ok(e.v === 45000 && e.cur === 'ARS' && e.cat === 'comida' && e.desc === 'Almoço', 'almoço 45.000 pesos ' + JSON.stringify(e));
e = R.parseExpense('táxi R$ 32,50', cats, 'ARS'); ok(e.v === 32.5 && e.cur === 'BRL' && e.cat === 'transp', 'táxi em reais com centavos');
e = R.parseExpense('ingresso teleférico 30 mil', cats, 'ARS'); ok(e.v === 30000 && e.cur === '' && e.cat === 'passeios', '30 mil sem moeda');
e = R.parseExpense('lembrancinhas US$ 40', cats, 'ARS'); ok(e.v === 40 && e.cur === 'USD' && e.cat === 'compras', 'dólares');
e = R.parseExpense('1.234,50', cats); ok(e.v === 1234.5, 'valor com milhar e vírgula');
ok(isNaN(R.parseExpense('jantar', cats).v), 'sem valor fica vazio');
// inteligência da viagem
const I = [
  { id: 'f', date: '2031-12-24', time: '14:50', type: 'flight', title: 'Voo para Bariloche', code: 'AB12' },
  { id: 'c', date: '2031-12-24', time: '16:00', type: 'car', title: 'Retirar carro' },
  { id: 'a', date: '2031-12-26', time: '10:00', type: 'activity', title: 'Cerro Catedral', lat: -41.17, lon: -71.44 },
  { id: 'b', date: '2031-12-26', time: '10:30', type: 'food', title: 'Almoço' },
  { id: 'd', date: '2031-12-26', time: '13:00', type: 'activity', title: 'Navegação Isla Victoria', lat: -41.05, lon: -71.55, dur: 30 },
  { id: 'e', date: '2031-12-26', time: '14:00', type: 'activity', title: 'Villa La Angostura', lat: -40.76, lon: -71.65 },
  { id: 's', date: '2031-12-25', time: '16:00', type: 'stay', title: 'Apartamento', status: 'pend' }
];
const A = R.analyze(I, { start: '2031-12-24', end: '2032-01-01', wx: { '2031-12-26': { pop: 80 } }, budget: [{ name: 'Alimentação', budget: 100, spent: 150 }] });
const kinds = A.map(x => x.kind);
ok(A[0].kind === 'conflito' && A[0].ids.join() === 'a,b', 'conflito de horário vem primeiro');
ok(kinds.includes('voo') && A.find(x => x.kind === 'voo').ids.join() === 'f,c', 'pouco tempo depois do voo');
ok(kinds.includes('distancia') && A.find(x => x.kind === 'distancia').ids.join() === 'd,e', 'deslocamento longo com pouco tempo (em linha reta)');
ok(kinds.includes('chuva') && kinds.includes('pendente') && kinds.includes('orcamento') && kinds.includes('hospedagem'), 'chuva, pendência, orçamento e noite sem hospedagem');
ok(!A.some(x => x.kind === 'semcodigo'), 'sem código só para voos e reservas confirmadas');
ok(R.analyze([{ id: 'h', date: '2031-12-25', time: '16:00', type: 'stay', title: 'Hotel', status: 'ok' }]).some(x => x.kind === 'semcodigo'), 'hotel confirmado sem código gera dica');
ok(Math.abs(R.km({ lat: -41.13, lon: -71.31 }, { lat: -34.6, lon: -58.38 }) - 1345) < 10, 'distância em linha reta Bariloche–Buenos Aires');
let P = R.prep({ items: I, checks: { done: 5, total: 10 }, docs: 1, persons: 2 });
ok(P.pct > 30 && P.pct < 80 && P.parts.length === 8, 'preparação parcial: ' + P.pct + '%');
const P2 = R.prep({ items: I, checks: { done: 5, total: 10 }, docs: 1, persons: 2, na: ['seguro', 'docs'] });
ok(P2.pct > P.pct && P2.parts.find(p => p.k === 'seguro').na, 'marcar como não se aplica muda o índice');
ok(R.prep({ items: [], na: ['voos', 'hosp', 'docs', 'seguro', 'transp', 'passeios', 'malas', 'pend'] }).pct === 100, 'tudo não aplicável = 100%');
ok(!R.analyze([{ id: 'v', date: '2031-12-24', time: '14:50', type: 'flight', title: 'Voo → Buenos Aires (Aeroparque)', code: 'X' }], { wx: { '2031-12-24': { pop: 90 } } }).some(x => x.kind === 'chuva'), 'Aeroparque não conta como passeio ao ar livre');
ok(R.analyze([{ id: 'p', date: '2031-12-24', time: '10:00', type: 'activity', title: 'Parque Nacional' }], { wx: { '2031-12-24': { pop: 90 } } }).some(x => x.kind === 'chuva'), 'passeio no parque com chuva gera alerta');
if (fail) { console.log(`\n${fail} FALHA(S)`); process.exit(1); } else console.log('\nregras: tudo certo');
