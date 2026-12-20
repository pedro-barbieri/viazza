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
if (fail) { console.log(`\n${fail} FALHA(S)`); process.exit(1); } else console.log('\nregras: tudo certo');
