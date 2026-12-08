const test = require('node:test');
const assert = require('node:assert/strict');

const { validarListaProdutos } = require('../validacoes');

// Lista válida
test('Deve aceitar uma lista de produtos válida', () => {
    assert.strictEqual(
        validarListaProdutos([1, 2, 3], [2, 1, 5]),
        true
    );
});

// Arrays inválidos
test('Deve rejeitar IDs que não sejam um array', () => {
    assert.strictEqual(validarListaProdutos(1, [2]), false);
});

test('Deve rejeitar quantidades que não sejam um array', () => {
    assert.strictEqual(validarListaProdutos([1], 2), false);
});

test('Deve rejeitar uma lista vazia', () => {
    assert.strictEqual(validarListaProdutos([], []), false);
});

test('Deve rejeitar arrays com tamanhos diferentes', () => {
    assert.strictEqual(validarListaProdutos([1, 2], [1]), false);
});

// IDs dos produtos
test('Deve rejeitar um ID de produto igual a zero', () => {
    assert.strictEqual(validarListaProdutos([0], [1]), false);
});

test('Deve rejeitar um ID de produto negativo', () => {
    assert.strictEqual(validarListaProdutos([-1], [1]), false);
});

test('Deve rejeitar IDs de produtos repetidos', () => {
    assert.strictEqual(validarListaProdutos([1, 1], [2, 3]), false);
});

test('Deve rejeitar um ID que não seja inteiro', () => {
    assert.strictEqual(validarListaProdutos([1.5], [2]), false);
});

// Quantidades
test('Deve rejeitar quantidade igual a zero', () => {
    assert.strictEqual(validarListaProdutos([1], [0]), false);
});

test('Deve rejeitar quantidade negativa', () => {
    assert.strictEqual(validarListaProdutos([1], [-2]), false);
});

test('Deve rejeitar quantidade decimal', () => {
    assert.strictEqual(validarListaProdutos([1], [1.5]), false);
});

// Conversão numérica
test('Deve aceitar IDs e quantidades numéricos em formato de string', () => {
    assert.strictEqual(validarListaProdutos(['1', '2'], ['3', '4']), true);
});