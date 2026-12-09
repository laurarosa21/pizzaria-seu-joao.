// legacy_pizzaria.js
// Versão MONOLÍTICA: uma única função faz tudo (validar, calcular, imprimir, avisar).
// Rodar com: node legacy_pizzaria.js

function processarPedidoPizzaria(nome, telefone, sabor, tamanho, entrega, endereco) {
  if (!nome || !telefone) {
    console.log('Erro: Nome e telefone são obrigatórios');
    return;
  }

  // Cardápio e preços "enterrados" dentro de if/else aninhados
  let preco = 0;
  if (sabor === 'calabresa') {
    if (tamanho === 'P') {
      preco = 30;
    } else if (tamanho === 'M') {
      preco = 40;
    } else if (tamanho === 'G') {
      preco = 50;
    } else {
      console.log('Erro: Tamanho inválido (use P, M ou G)');
      return;
    }
  } else if (sabor === 'mussarela') {
    if (tamanho === 'P') {
      preco = 25;
    } else if (tamanho === 'M') {
      preco = 35;
    } else if (tamanho === 'G') {
      preco = 45;
    } else {
      console.log('Erro: Tamanho inválido (use P, M ou G)');
      return;
    }
  } else if (sabor === 'portuguesa') {
    if (tamanho === 'P') {
      preco = 32;
    } else if (tamanho === 'M') {
      preco = 42;
    } else if (tamanho === 'G') {
      preco = 52;
    } else {
      console.log('Erro: Tamanho inválido (use P, M ou G)');
      return;
    }
  } else {
    console.log('Erro: Sabor indisponível no cardápio');
    return;
  }

  // Taxa de entrega "hardcoded" (o valor 5 também aparece no texto da mensagem abaixo)
  if (entrega === true) {
    if (!endereco) {
      console.log('Erro: Endereço é obrigatório para entrega');
      return;
    }
    preco = preco + 5;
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