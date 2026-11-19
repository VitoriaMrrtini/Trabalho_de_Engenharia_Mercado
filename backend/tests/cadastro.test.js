const test = require('node:test');
const assert = require('node:assert');

const { validarNome } = require('../validacoes');

test('Verificar se o nome do cliente é válido', () => {
    assert.strictEqual(validarNome('Maria Silva'), true);
});

test('Verificar se o nome está vazio', () => {
    assert.strictEqual(validarNome(''), false);
});

test('Verificar se o nome possui menos de 3 caracteres', () => {
    assert.strictEqual(validarNome('Ma'), false);
});

test('Verificar se o nome contém apenas espaços', () => {
    assert.strictEqual(validarNome('   '), false);
});