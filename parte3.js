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

function calcularPreco(sabor, tamanho, entrega) {
    let preco = precoBase(sabor, tamanho);

    if (preco > 0 && entrega) {
        preco += TAXAS.entrega;
    }

    return preco;
}

function processarPedidoPizzaria(nome, telefone, sabor, tamanho, entrega, endereco) {
  if (!nome || !telefone) {
    console.log('Erro: Nome e telefone são obrigatórios');
    return;
  }

  // Cardápio e preços "enterrados" dentro de if/else aninhados
if (!validarSabor(sabor)) {
    console.log('Erro: Sabor indisponível no cardápio');
    return;
}

let preco = precoBase(sabor, tamanho);

if (preco === 0) {
    console.log('Erro: Tamanho inválido (use P, M ou G)');
    return;
}

  // Taxa de entrega "hardcoded" (o valor 5 também aparece no texto da mensagem abaixo)
  if (entrega === true) {
    if (!endereco) {
      console.log('Erro: Endereço é obrigatório para entrega');
      return;
    }
   preco = calcularPreco(sabor, tamanho, entrega);
  }

  // Impressão na cozinha (simulada com console.log)
  console.log('===== COZINHA =====');
  console.log('Cliente: ' + nome);
  console.log('Pizza: ' + sabor + ' (' + tamanho + ')');
  if (entrega === true) {
    console.log('Entregar em: ' + endereco);
  } else {
    console.log('Cliente retira no balcão');
  }
  console.log('===================');

  // Mensagem de WhatsApp (simulada com console.log), montada e enviada na mesma função
  let mensagem = 'Olá, ' + nome + '! Seu pedido de pizza ' + sabor + ' (' + tamanho + ') foi confirmado. ';
  if (entrega === true) {
    mensagem = mensagem + 'Entrega em ' + endereco + ' (taxa de R$ 5,00 inclusa). ';
  }
  mensagem = mensagem + 'Total: R$ ' + preco.toFixed(2).replace('.', ',');
  console.log('[WhatsApp para ' + telefone + '] ' + mensagem);
}

// Três pedidos de exemplo
const pedidoMaria = {
    nome: 'Maria',
    telefone: '88999990000',
    sabor: 'calabresa',
    tamanho: 'G',
    entrega: true,
    endereco: 'Rua das Flores, 120'
};

const resultado = processarPedido(
    pedidoMaria,
    imprimirNaCozinha,
    notificarCliente
);

console.log(resultado);

function imprimirNaCozinha(pedido) {
    console.log('===== COZINHA =====');
    console.log('Cliente: ' + pedido.nome);
    console.log('Pizza: ' + pedido.sabor + ' (' + pedido.tamanho + ')');

    if (pedido.entrega === true) {
        console.log('Entregar em: ' + pedido.endereco);
    } else {
        console.log('Cliente retira no balcão');
    }

    console.log('===================');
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

function notificarCliente(pedido, mensagem) {
    console.log('[WhatsApp para ' + pedido.telefone + '] ' + mensagem);
}

function processarPedido(pedido, imprimirNaCozinha, notificarCliente) {
    if (!pedido.nome || !pedido.telefone) {
        return { sucesso: false, erro: 'Nome e telefone são obrigatórios' };
    }

    if (!validarSabor(pedido.sabor)) {
        return { sucesso: false, erro: 'Sabor indisponível no cardápio' };
    }

    let preco = precoBase(pedido.sabor, pedido.tamanho);

    if (preco === 0) {
        return { sucesso: false, erro: 'Tamanho inválido (use P, M ou G)' };
    }

    if (pedido.entrega === true) {
        if (!pedido.endereco) {
            return { sucesso: false, erro: 'Endereço é obrigatório para entrega' };
        }

        preco = calcularPreco(pedido.sabor, pedido.tamanho, true);
    }

    imprimirNaCozinha(pedido);

    let mensagem = montarMensagemConfirmacao(pedido, preco);
    notificarCliente(pedido, mensagem);

    return { sucesso: true, total: preco };
}