// Testes do leitor de vouchers: node tests/voucher.test.cjs
const assert = require('assert');
const V = require('../js/voucher.js');
const S = require('./fixtures/vouchers.cjs');
const P = t => V.parse(t, { year: 2026, start: '2026-12-24' });
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('✓', name); };

ok('LATAM: dois voos com datas, horários, rota e código', () => {
  const r = P(S.latam); assert.equal(r.kind, 'flight'); assert.equal(r.items.length, 2);
  assert.equal(r.items[0].date, '2026-12-24'); assert.equal(r.items[0].time, '14:50'); assert.match(r.items[0].title, /LA 3667 · Vitória → Rio \(Galeão\)/);
  assert.equal(r.items[1].date, '2027-01-01'); assert.equal(r.items[1].time, '21:10'); assert.equal(r.items[0].code, 'QWERTY');
});
ok('Aerolíneas: PNR entre parênteses, data 24DEC e chegada no dia seguinte', () => {
  const r = P(S.aerolineas); assert.equal(r.code, 'ASDFGH'); assert.equal(r.items.length, 2);
  assert.equal(r.items[0].date, '2026-12-24'); assert.match(r.items[0].note, /00:35 do dia seguinte/);
  assert.match(r.items[1].title, /Aeroparque\) → Bariloche/); assert.equal(r.items[1].time, '06:10');
});
ok('Booking: nome do hotel, check-in/out, endereço e código com pontos', () => {
  const r = P(S.booking); assert.equal(r.kind, 'stay'); assert.equal(r.items.length, 2);
  assert.match(r.items[0].title, /Hotel Patagonia Sur/); assert.equal(r.items[0].date, '2026-12-25'); assert.equal(r.items[0].time, '14:00');
  assert.equal(r.items[1].date, '2026-12-31'); assert.match(r.items[0].place, /Elflein 340/); assert.equal(r.code, '1111.222.333');
});
ok('Airbnb: datas sem ano não confundem horário com ano', () => {
  const r = P(S.airbnb); assert.equal(r.items[0].date, '2026-12-25'); assert.equal(r.items[0].time, '15:00'); assert.equal(r.items[1].date, '2026-12-31');
});
ok('Locadora: retirada, devolução, local e modelo', () => {
  const r = P(S.car); assert.equal(r.kind, 'car'); assert.equal(r.items[0].date, '2026-12-27'); assert.equal(r.items[0].time, '09:00');
  assert.equal(r.items[1].time, '19:00'); assert.match(r.items[0].place, /Salta 587/); assert.match(r.items[0].note, /Polo/);
});
ok('Passeio: não é confundido com voo', () => {
  const r = P(S.tour); assert.equal(r.items[0].type, 'activity'); assert.match(r.items[0].title, /Tronador/); assert.equal(r.items[0].time, '08:00');
});
ok('Inglês: data "Jul 12, 2025" e PM', () => {
  const r = P(S.en); assert.equal(r.items[0].date, '2025-07-12'); assert.equal(r.items[0].time, '22:25');
});
ok('Texto vazio ou sem reserva não quebra', () => { P(''); P('olá, tudo bem?'); P('<<<>>> 99/99/9999 25:99'); });
console.log(`\n${n} testes do leitor passaram.`);
