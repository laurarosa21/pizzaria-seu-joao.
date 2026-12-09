const pizzaria = require('./pizzaria');

const {
    imprimirNaCozinha,
    notificarCliente
} = require('./canais');

const pedidoMaria = {
    nome: 'Maria',
    telefone: '88999990000',
    sabor: 'calabresa',
    tamanho: 'G',
    entrega: true,
    endereco: 'Rua das Flores, 120'
};

const resultado = pizzaria.processarPedido(
    pedidoMaria,
    imprimirNaCozinha,
    notificarCliente
);

if (!resultado.sucesso) {
    console.log('Erro: ' + resultado.erro);
} else {
    console.log('Pedido processado! Total: R$ ' +
        resultado.total.toFixed(2).replace('.', ','));
}