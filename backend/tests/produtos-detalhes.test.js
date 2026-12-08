const { test } = require('node:test');
const assert = require('node:assert/strict');
const criarConsulta = require('../produtos-detalhes');
const resposta = () => ({ codigo: 200, headers: {}, set(k, v) { this.headers[k] = v; return this; }, status(n) { this.codigo = n; return this; }, json(d) { this.dados = d; return this; } });
const linha = (extras = {}) => ({ id_produto: 15, nome: 'Arroz', descricao: 'Arroz branco', categoria: 'Cereais', preco: '7.99', estoque: 3, data_validade: '2027-01-31', especificacao: null, ...extras });

test('rejeita IDs inválidos antes de consultar o banco', async () => {
  const rota = criarConsulta({ execute: async () => assert.fail('Não deveria consultar') });
  for (const id of ['0', '-1', 'abc', '1 OR 1=1', '1.5', '2147483648']) {
    const res = resposta(); await rota({ params: { id } }, res); assert.equal(res.codigo, 400);
  }
});
test('produto inexistente retorna 404', async () => {
  const res = resposta(); await criarConsulta({ execute: async () => [[]] })({ params: { id: '15' } }, res);
  assert.equal(res.codigo, 404);
});
test('consulta parametrizada monta as especificações a partir do texto da coluna', async () => {
  const res = resposta();
  const rota = criarConsulta({ execute: async (sql, args) => {
    assert.match(sql, /WHERE p.id_produto = \?/i); assert.deepEqual(args, [15]);
    return [[linha({ especificacao: 'Peso: 1 kg\nTipo: Branco' })]];
  } });
  await rota({ params: { id: '15' } }, res);
  assert.equal(res.codigo, 200); assert.equal(res.dados.nome, 'Arroz');
  assert.equal(res.dados.data_validade, '2027-01-31');
  assert.deepEqual(res.dados.especificacoes, [
    { caracteristica: 'Peso', valor: '1 kg' },
    { caracteristica: 'Tipo', valor: 'Branco' }
  ]);
  assert.equal(res.headers['Cache-Control'], 'no-store');
});
test('especificações em JSON também são aceitas', async () => {
  const res = resposta();
  const especificacao = JSON.stringify([{ caracteristica: 'Peso', valor: '1 kg' }]);
  await criarConsulta({ execute: async () => [[linha({ especificacao })]] })({ params: { id: '15' } }, res);
  assert.deepEqual(res.dados.especificacoes, [{ caracteristica: 'Peso', valor: '1 kg' }]);
});
test('ausência de especificações e campos opcionais não oculta o produto', async () => {
  const res = resposta(); await criarConsulta({ execute: async () => [[linha({ descricao: null, data_validade: null })]] })({ params: { id: '15' } }, res);
  assert.deepEqual(res.dados.especificacoes, []); assert.equal(res.dados.descricao, null);
  assert.equal(res.dados.data_validade, null);
});
test('cada requisição usa estoque e preço atuais', async () => {
  let produto = linha(); const rota = criarConsulta({ execute: async () => [[produto]] });
  const a = resposta(); await rota({ params: { id: '15' } }, a); assert.equal(a.dados.disponivel, true);
  produto = linha({ estoque: 0, preco: '9.99' });
  const b = resposta(); await rota({ params: { id: '15' } }, b); assert.equal(b.dados.disponivel, false); assert.equal(b.dados.preco, '9.99');
});
test('erro SQL não expõe detalhes internos ao cliente', async t => {
  t.mock.method(console, 'error', () => {});
  const res = resposta(); await criarConsulta({ execute: async () => { throw new Error('senha/host privados'); } })({ params: { id: '15' } }, res);
  assert.equal(res.codigo, 500); assert.doesNotMatch(res.dados.error, /privados/);
});