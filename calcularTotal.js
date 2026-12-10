
const sabores = require('../data/sabores');

function calcularTotal(itens, tipo) {
  if (!Array.isArray(itens) || itens.length === 0) {
    throw new Error('O pedido precisa ter pelo menos um item.');
  }

  let total = 0;

  for (const item of itens) {
    const sabor = sabores.find(
      (s) => s.id === Number(item.saborId)
    );

    if (!sabor) {
      throw new Error('Sabor não encontrado.');
    }

    if (!sabor.disponivel) {
      throw new Error('Este sabor está indisponível.');
    }

    const tamanho = String(item.tamanho).toUpperCase();
    const quantidade = Number(item.quantidade);

    if (!['P', 'M', 'G'].includes(tamanho)) {
      throw new Error('Tamanho inválido.');
    }

    if (!Number.isInteger(quantidade) || quantidade < 1) {
      throw new Error('Quantidade inválida.');
    }

    total += sabor.precos[tamanho] * quantidade;
  }

  if (tipo === 'entrega') {
    total += 500;
  } else if (tipo !== 'retirada') {
    throw new Error('Tipo de pedido inválido.');
  }

  return total;
}

module.exports = calcularTotal;
