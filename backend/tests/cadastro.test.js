const test = require('node:test');
const assert = require('node:assert');

const { validarNome, validarEmail } = require('../validacoes');

// Validação de Nome do Usuário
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

test('Deve aceitar um nome com exatamente 3 caracteres', () => {
    assert.strictEqual(validarNome('Ana'), true);
});

test('Deve rejeitar valores que não sejam strings', () => {
    assert.strictEqual(validarNome(123), false);
});

test('Deve aceitar um nome com espaços no início e no fim', () => {
    assert.strictEqual(validarNome('  Maria Silva  '), true);
});

test('Deve rejeitar um nome com apenas dois caracteres', () => {
    assert.strictEqual(validarNome('Jo'), false);
});

test('Deve aceitar um nome com mais de três caracteres', () => {
    assert.strictEqual(validarNome('João Pedro'), true);
});

test('Deve rejeitar um valor nulo', () => {
    assert.strictEqual(validarNome(null), false);
});

test('Deve rejeitar um valor indefinido', () => {
    assert.strictEqual(validarNome(undefined), false);
});


// Validação de Email
test('Deve aceitar um e-mail válido', () => {
    assert.strictEqual(validarEmail('maria@gmail.com'), true);
});

test('Deve rejeitar um e-mail sem @', () => {
    assert.strictEqual(validarEmail('mariagmail.com'), false);
});

test('Deve rejeitar um e-mail sem domínio', () => {
    assert.strictEqual(validarEmail('maria@'), false);
});

test('Deve rejeitar um e-mail vazio', () => {
    assert.strictEqual(validarEmail(''), false);
});

test('Deve rejeitar um e-mail contendo apenas espaços', () => {
    assert.strictEqual(validarEmail('   '), false);
});

test('Deve rejeitar valores que não sejam strings', () => {
    assert.strictEqual(validarEmail(123), false);
});

// Validação de senha

// test('Deve aceitar uma ', () => {
//     assert.strictEqual(validarEmail('maria@gmail.com'), true);
// });

// test('Deve rejeitar um e-mail sem @', () => {
//     assert.strictEqual(validarEmail('mariagmail.com'), false);
// });

// test('Deve rejeitar um e-mail sem domínio', () => {
//     assert.strictEqual(validarEmail('maria@'), false);
// });

// test('Deve rejeitar um e-mail vazio', () => {
//     assert.strictEqual(validarEmail(''), false);
// });

// test('Deve rejeitar um e-mail contendo apenas espaços', () => {
//     assert.strictEqual(validarEmail('   '), false);
// });

// test('Deve rejeitar valores que não sejam strings', () => {
//     assert.strictEqual(validarEmail(123), false);
// });