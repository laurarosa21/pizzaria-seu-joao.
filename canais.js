function imprimirNaCozinha(pedido) {
    console.log('===== COZINHA =====');
    console.log('Cliente: ' + pedido.nome);
    console.log('Pizza: ' + pedido.sabor + ' (' + pedido.tamanho + ')');

    if (pedido.entrega) {
        console.log('Entregar em: ' + pedido.endereco);
    } else {
        console.log('Cliente retira no balcão');
    }

    console.log('===================');
}

function notificarCliente(pedido, mensagem) {
    console.log('[WhatsApp para ' + pedido.telefone + '] ' + mensagem);
}

module.exports = {
    imprimirNaCozinha,
    notificarCliente
};