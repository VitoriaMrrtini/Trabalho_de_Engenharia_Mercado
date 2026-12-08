const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const codigo = fs.readFileSync(path.join(__dirname, '../../frontend/js/detalhes_produto.js'), 'utf8');
class Elemento {
  constructor() { this.children = []; this.eventos = {}; this.hidden = false; this.textContent = ''; }
  setAttribute() { }
  replaceChildren(...filhos) { this.children = filhos; }
  append(...filhos) { this.children.push(...filhos); }
  addEventListener(nome, fn) { this.eventos[nome] = fn; }
}
const produto = () => ({ nome: 'Arroz', preco: '7.99', descricao: 'Descrição do arroz', data_validade: '2027-01-31', disponivel: true, especificacoes: [{ caracteristica: 'Peso', valor: '1 kg' }] });
async function pagina(busca = '?id=15', obter = () => ({ ok: true, json: async () => produto() })) {
  const elementos = {};
  const doc = { getElementById: id => elementos[id] ||= new Elemento(), createElement: () => new Elemento() };
  const contexto = vm.createContext({
    document: doc, window: { location: { search: busca } }, URLSearchParams, Intl, AbortSignal, console, fetch: async (url, opcoes) => {
      assert.equal(url, 'http://localhost:3000/produtos/15'); assert.equal(opcoes.cache, 'no-store'); return obter();
    }
  });
  vm.runInContext(codigo, contexto); await new Promise(r => setImmediate(r));
  return elementos;
}
test('apresenta nome, preço, validade e especificações usando texto', async () => {
  const dados = produto(); dados.nome = '<img src=x onerror=alert(1)>';
  const e = await pagina('?id=15', () => ({ ok: true, json: async () => dados }));
  assert.equal(e.nomeProduto.textContent, dados.nome); assert.equal(e.nomeProduto.children.length, 0);
  assert.match(e.precoProduto.textContent, /7,99/); assert.equal(e.validadeProduto.textContent, '31/01/2027');
  assert.equal(e.especificacoes.children.length, 2); assert.equal(e.detalhes.hidden, false);
});
test('campos opcionais ausentes e indisponibilidade', async () => {
  const e = await pagina('?id=15', () => ({ ok: true, json: async () => ({ ...produto(), descricao: null, data_validade: null, disponivel: false, especificacoes: [] }) }));
  assert.equal(e.descricaoProduto.textContent, 'Descrição não informada.'); assert.equal(e.validadeProduto.textContent, 'Validade não informada.');
  assert.equal(e.disponibilidade.textContent, 'Indisponível'); assert.equal(e.semEspecificacoes.hidden, false);
});
test('botão de atualização apresenta os novos dados', async () => {
  const dados = produto(); const e = await pagina('?id=15', () => ({ ok: true, json: async () => dados }));
  dados.preco = '9.99'; await e.atualizarProduto.eventos.click(); assert.match(e.precoProduto.textContent, /9,99/);
});
test('falha permite nova tentativa e esconde dados antigos', async () => {
  let falhar = true;
  const e = await pagina('?id=15', () => { if (falhar) throw new Error('offline'); return { ok: true, json: async () => produto() }; });
  assert.equal(e.tentarNovamente.hidden, false); assert.equal(e.detalhes.hidden, true);
  falhar = false; await e.tentarNovamente.eventos.click(); assert.equal(e.detalhes.hidden, false);
});
test('ID ausente e produto inexistente exibem mensagens próprias', async () => {
  const a = await pagina(''); assert.match(a.mensagem.textContent, /Produto inválido/);
  const b = await pagina('?id=15', () => ({ ok: false, status: 404 })); assert.equal(b.mensagem.textContent, 'Produto não encontrado.');
});
