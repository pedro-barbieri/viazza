// Servidor local com o Code.gs real, para o teste de ponta a ponta
const http = require('http'); const { makeGas } = require('./gas.test.cjs'); const g = makeGas();
http.createServer((req, res) => { let b = ''; req.on('data', d => b += d); req.on('end', () => {
  const out = req.method === 'POST' ? g.doPost({ postData: { contents: b } }) : g.doGet({ parameter: Object.fromEntries(new URL(req.url, 'http://x').searchParams) });
  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(out.s); }); }).listen(+process.argv[2] || 8766);
