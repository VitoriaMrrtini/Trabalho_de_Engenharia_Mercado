const test = require('node:test');
const assert = require('node:assert');

const { excluirListaProduto } = require('../operacoesLista');

// Simula a exclusão de uma lista existente
test('Deve excluir a lista do cliente com sucesso', async () => {
    const poolFake = {
        execute: async () => [{ affectedRows: 3 }]
    };

    const resultado = await excluirListaProduto(poolFake, 1);

    assert.strictEqual(resultado, 3);
});

// Simula a tentativa de excluir uma lista inexistente
test('Deve retornar zero quando não existir lista para excluir', async () => {
    const poolFake = {
        execute: async () => [{ affectedRows: 0 }]
    };

    const resultado = await excluirListaProduto(poolFake, 1);

    assert.strictEqual(resultado, 0);
});

// Simula uma falha na consulta ao banco
test('Deve lançar erro quando a exclusão falhar', async () => {
    const poolFake = {
        execute: async () => {
            throw new Error('Erro no banco de dados');
        }
    };

    await assert.rejects(
        excluirListaProduto(poolFake, 1),
        /Erro no banco de dados/
    );
});