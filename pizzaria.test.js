const assert = require('node:assert');

const { processarPedido } = require('./pizzaria');

let chamadasCozinha = 0;
let chamadasCliente = 0;

function cozinhaFalsa(pedido) {
    chamadasCozinha++;
}

function clienteFalso(pedido, mensagem) {
    chamadasCliente++;
}

// Teste 1: calabresa média para retirada custa R$ 40
const pedido1 = {
    nome: 'Carlos',
    telefone: '88988887777',
    sabor: 'calabresa',
    tamanho: 'M',
    entrega: false
};

const resultado1 = processarPedido(
    pedido1,
    cozinhaFalsa,
    clienteFalso
);

assert.strictEqual(resultado1.sucesso, true);
assert.strictEqual(resultado1.total, 40);

console.log('Teste 1 passou!');

// Teste 2: sabor inválido deve ser rejeitado
chamadasCozinha = 0;
chamadasCliente = 0;

const pedido2 = {
    nome: 'Ana',
    telefone: '88977776666',
    sabor: 'strogonoff',
    tamanho: 'P',
    entrega: false
};

const resultado2 = processarPedido(
    pedido2,
    cozinhaFalsa,
    clienteFalso
);

assert.strictEqual(resultado2.sucesso, false);
assert.strictEqual(chamadasCozinha, 0);
assert.strictEqual(chamadasCliente, 0);

console.log('Teste 2 passou!');

// Teste 3: pedido válido chama a cozinha e o cliente uma vez
chamadasCozinha = 0;
chamadasCliente = 0;

const pedido3 = {
    nome: 'Maria',
    telefone: '88999990000',
    sabor: 'calabresa',
    tamanho: 'G',
    entrega: true,
    endereco: 'Rua das Flores, 120'
};

const resultado3 = processarPedido(
    pedido3,
    cozinhaFalsa,
    clienteFalso
);

assert.strictEqual(resultado3.sucesso, true);
assert.strictEqual(chamadasCozinha, 1);
assert.strictEqual(chamadasCliente, 1);

console.log('Teste 3 passou!');

console.log('Todos os testes passaram!');

// Teste 4: entrega deve adicionar R$ 5 ao preço
const pedido4 = {
    nome: 'Maria',
    telefone: '88999990000',
    sabor: 'calabresa',
    tamanho: 'G',
    entrega: true,
    endereco: 'Rua das Flores, 120'
};

const resultado4 = processarPedido(
    pedido4,
    cozinhaFalsa,
    clienteFalso
);

assert.strictEqual(resultado4.sucesso, true);
assert.strictEqual(resultado4.total, 55);

console.log('Teste 4 passou!');