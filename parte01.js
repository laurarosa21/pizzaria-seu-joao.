function validarSabor(sabor) {
    return sabor === 'calabresa' ||
           sabor === 'mussarela' ||
           sabor === 'portuguesa';
}

function precoBase(sabor, tamanho) {
    if (sabor === 'calabresa') {
        if (tamanho === 'P') return 30;
        if (tamanho === 'M') return 40;
        if (tamanho === 'G') return 50;
    } else if (sabor === 'mussarela') {
        if (tamanho === 'P') return 25;
        if (tamanho === 'M') return 35;
        if (tamanho === 'G') return 45;
    } else if (sabor === 'portuguesa') {
        if (tamanho === 'P') return 32;
        if (tamanho === 'M') return 42;
        if (tamanho === 'G') return 52;
    }

    return 0;
}

function calcularPreco(sabor, tamanho, entrega) {
    let preco = precoBase(sabor, tamanho);

    if (preco > 0 && entrega) {
        preco += 5;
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
processarPedidoPizzaria('Maria', '88999990000', 'calabresa', 'G', true, 'Rua das Flores, 120');
processarPedidoPizzaria('Carlos', '88988887777', 'mussarela', 'M', false);
processarPedidoPizzaria('Ana', '88977776666', 'strogonoff', 'P', false);