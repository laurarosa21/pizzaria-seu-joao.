const CARDAPIO = {
    calabresa: { P: 30, M: 40, G: 50 },
    mussarela: { P: 25, M: 35, G: 45 },
    portuguesa: { P: 32, M: 42, G: 52 }
};

const TAXAS = {
    entrega: 5
};

function validarSabor(sabor) {
    return sabor === 'calabresa' ||
           sabor === 'mussarela' ||
           sabor === 'portuguesa';
}

function precoBase(sabor, tamanho) {
    if (!Object.hasOwn(CARDAPIO, sabor)) {
        return 0;
    }

    if (!Object.hasOwn(CARDAPIO[sabor], tamanho)) {
        return 0;
    }

    return CARDAPIO[sabor][tamanho];
}


function calcularPreco(sabor, tamanho, entrega, cupom) {
    let precoPizza = precoBase(sabor, tamanho);

    if (precoPizza === 0) {
        return 0;
    }

    if (cupom === 'PIZZA10') {
        precoPizza -= precoPizza * 0.10;
    }

    let total = precoPizza;

    if (entrega) {
        total += TAXAS.entrega;
    }

    return total;
}


function montarMensagemConfirmacao(pedido, total) {
    let mensagem = 'Olá, ' + pedido.nome +
        '! Seu pedido de pizza ' + pedido.sabor +
        ' (' + pedido.tamanho + ') foi confirmado. ';

    if (pedido.entrega === true) {
        mensagem += 'Entrega em ' + pedido.endereco +
            ' (taxa de R$ ' + TAXAS.entrega.toFixed(2).replace('.', ',') +
            ' inclusa). ';
    }

    mensagem += 'Total: R$ ' +
        total.toFixed(2).replace('.', ',');

    return mensagem;
}

function processarPedido(pedido, imprimirNaCozinha, notificarCliente) {
    if (!pedido.nome || !pedido.telefone) {
        return { sucesso: false, erro: 'Nome e telefone são obrigatórios' };
    }

    if (!validarSabor(pedido.sabor)) {
        return { sucesso: false, erro: 'Sabor indisponível no cardápio' };
    }

    const preco = precoBase(pedido.sabor, pedido.tamanho);

    if (preco === 0) {
        return { sucesso: false, erro: 'Tamanho inválido (use P, M ou G)' };
    }

    if (pedido.entrega === true && !pedido.endereco) {
        return { sucesso: false, erro: 'Endereço é obrigatório para entrega' };
    }

    if (pedido.cupom && pedido.cupom !== 'PIZZA10') {
    return { sucesso: false, erro: 'Cupom inválido' };
}


}

const total = calcularPreco(
    pedido.sabor,
    pedido.tamanho,
    pedido.entrega,
    pedido.cupom
);

    const mensagem = montarMensagemConfirmacao(pedido, total);

    imprimirNaCozinha(pedido);
    notificarCliente(pedido, mensagem);

    return { sucesso: true, total: total };
}

module.exports = {
    validarSabor,
    precoBase,
    calcularPreco,
    montarMensagemConfirmacao,
    processarPedido
};