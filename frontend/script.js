
const sabores = [
    {
        id: 1,
        nome: 'Calabresa',
        disponivel: true,
        precos: { P: 3000, M: 4000, G: 5000 }
    },
    {
        id: 2,
        nome: 'Mussarela',
        disponivel: true,
        precos: { P: 2500, M: 3500, G: 4500 }
    },
    {
        id: 3,
        nome: 'Portuguesa',
        disponivel: true,
        precos: { P: 3200, M: 4200, G: 5200 }
    },
    {
        id: 4,
        nome: 'Frango com catupiry',
        disponivel: false,
        precos: { P: 3200, M: 4200, G: 5200 }
    }
];

const TAXA_ENTREGA = 500;
const NUMERO_PIZZARIA = "5585999999999";

let carrinho = [];

function formatarMoeda(valor) {
    return (valor / 100).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function mostrarCardapio() {
    const lista = document.getElementById('lista-sabores');

    lista.innerHTML = '';

    sabores.forEach(sabor => {
        const card = document.createElement('div');
        card.className = 'pizza';

        card.innerHTML = `
            <h3>${sabor.nome}</h3>

            <p>
                ${sabor.disponivel ? 'Disponível' : 'Esgotado'}
            </p>

            <label>Tamanho:</label>

            <select id="tamanho-${sabor.id}">
                <option value="P">Pequena</option>
                <option value="M">Média</option>
                <option value="G">Grande</option>
            </select>

            <p id="preco-${sabor.id}">
                ${formatarMoeda(sabor.precos.P)}
            </p>

            <label>Quantidade:</label>

            <input
                type="number"
                id="quantidade-${sabor.id}"
                value="1"
                min="1"
            >

            <button
                id="botao-${sabor.id}"
                ${!sabor.disponivel ? 'disabled' : ''}
            >
                ${sabor.disponivel ? 'Adicionar' : 'Indisponível'}
            </button>
        `;

        lista.appendChild(card);

        const tamanho = card.querySelector(`#tamanho-${sabor.id}`);

        tamanho.addEventListener('change', () => {
            document.getElementById(`preco-${sabor.id}`).textContent =
                formatarMoeda(sabor.precos[tamanho.value]);
        });

        const botao = card.querySelector(`#botao-${sabor.id}`);

        botao.addEventListener('click', () => {
            adicionarCarrinho(sabor.id);
        });
    });
}

function adicionarCarrinho(id) {
    const sabor = sabores.find(item => item.id === id);

    if (!sabor || !sabor.disponivel) {
        return;
    }

    const tamanho = document.getElementById(`tamanho-${id}`).value;

    const quantidade = Number(
        document.getElementById(`quantidade-${id}`).value
    );

    if (!Number.isInteger(quantidade) || quantidade < 1) {
        alert('Digite uma quantidade válida.');
        return;
    }

    const preco = sabor.precos[tamanho];

    carrinho.push({
        id: sabor.id,
        nome: sabor.nome,
        tamanho: tamanho,
        quantidade: quantidade,
        precoUnitario: preco
    });

    mostrarCarrinho();
}

function removerItem(indice) {
    carrinho.splice(indice, 1);
    mostrarCarrinho();
}

function calcularTotal(itens, tipo) {
    let total = 0;

    itens.forEach(item => {
        total += item.precoUnitario * item.quantidade;
    });

    if (tipo === 'entrega') {
        total += TAXA_ENTREGA;
    }

    return total;
}

function mostrarCarrinho() {
    const lista = document.getElementById('lista-carrinho');

    lista.innerHTML = '';

    carrinho.forEach((item, indice) => {
        const elemento = document.createElement('div');

        elemento.className = 'item-carrinho';

        elemento.innerHTML = `
            <p><strong>${item.nome}</strong></p>
            <p>Tamanho: ${item.tamanho}</p>
            <p>Quantidade: ${item.quantidade}</p>
            <p>Subtotal: ${formatarMoeda(
                item.precoUnitario * item.quantidade
            )}</p>

            <button onclick="removerItem(${indice})">
                Remover
            </button>
        `;

        lista.appendChild(elemento);
    });

    const total = calcularTotal(carrinho, 'retirada');

    document.getElementById('valor-total').textContent =
        formatarMoeda(total);
}

function controlarEndereco() {
    const tipo = document.querySelector(
        'input[name="tipo"]:checked'
    ).value;

    const campo = document.getElementById('campo-endereco');

    campo.style.display = tipo === 'entrega' ? 'block' : 'none';
}

document.querySelectorAll('input[name="tipo"]').forEach(opcao => {
    opcao.addEventListener('change', controlarEndereco);
});

function formatarTelefone(telefone) {
    let numero = telefone.replace(/\D/g, '');

    if (numero.startsWith('55')) {
        numero = numero.substring(2);
    }

    if (numero.length !== 10 && numero.length !== 11) {
        return null;
    }

    return '55' + numero;
}

// Finaliza o pedido, registra no banco e abre o WhatsApp.
document.getElementById('form-pedido').addEventListener('submit', async function(event) {
    event.preventDefault();

    const mensagemErro = document.getElementById('mensagem-erro');
    mensagemErro.textContent = '';

    const nome = document.getElementById('nome').value.trim();

    const telefoneDigitado = document.getElementById('telefone').value;
    const telefone = formatarTelefone(telefoneDigitado);

    const tipo = document.querySelector(
        'input[name="tipo"]:checked'
    ).value;

    const endereco = document.getElementById('endereco').value.trim();

    // Validações
    if (nome === '') {
        mensagemErro.textContent = 'Informe seu nome.';
        return;
    }

    if (!telefone) {
        mensagemErro.textContent =
            'Informe um telefone válido com DDD.';
        return;
    }

    if (carrinho.length === 0) {
        mensagemErro.textContent =
            'Adicione pelo menos uma pizza ao carrinho.';
        return;
    }

    if (tipo === 'entrega' && endereco === '') {
        mensagemErro.textContent =
            'Informe o endereço para a entrega.';
        return;
    }

    // Abre uma aba previamente para evitar bloqueio do navegador.
    const janelaWhatsApp = window.open('about:blank', '_blank');

    // Prepara os itens no formato esperado pelo backend.
    const itensPedido = carrinho.map(item => ({
        saborId: item.id,
        tamanho: item.tamanho,
        quantidade: item.quantidade
    }));

    try {
        // Envia o pedido para o backend salvar no TiDB.
        const resposta = await fetch('/api/pedidos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nome: nome,
                telefone: telefone,
                tipo: tipo,
                endereco: tipo === 'entrega' ? endereco : null,
                itens: itensPedido
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.erro || 'Não foi possível registrar o pedido.'
            );
        }

        // Monta a mensagem usando os valores calculados pelo servidor.
        let mensagem = `Olá! Meu nome é ${nome}.\n`;
        mensagem += `Meu telefone: ${telefone}\n\n`;
        mensagem += `Pedido nº ${dados.pedidoId}\n`;
        mensagem += `Meu pedido:\n`;

        carrinho.forEach(item => {
            mensagem +=
                `${item.quantidade}x ${item.nome} - tamanho ${item.tamanho}\n`;
        });

        mensagem += `\nTipo: ${tipo === 'entrega' ? 'Entrega' : 'Retirada'}\n`;

        if (tipo === 'entrega') {
            mensagem += `Endereço: ${endereco}\n`;
            mensagem += `Taxa de entrega: ${formatarMoeda(dados.taxaEntregaCentavos)}\n`;
        }

        mensagem += `\nSubtotal: ${formatarMoeda(dados.subtotalCentavos)}`;
        mensagem += `\nTotal: ${formatarMoeda(dados.totalCentavos)}`;

        const link = `https://wa.me/${NUMERO_PIZZARIA}?text=${encodeURIComponent(mensagem)}`;

        // Só abre o WhatsApp depois que o pedido foi salvo.
        if (janelaWhatsApp) {
            janelaWhatsApp.location.href = link;
        } else {
            alert(
                'Pedido registrado! Permita pop-ups no navegador para abrir o WhatsApp.'
            );
        }

        alert(`Pedido nº ${dados.pedidoId} registrado com sucesso!`);

    } catch (erro) {
        if (janelaWhatsApp) {
            janelaWhatsApp.close();
        }

        console.error('Erro ao finalizar pedido:', erro);

        mensagemErro.textContent = erro.message ||
            'Erro ao registrar o pedido. Tente novamente.';
    }
});

// Inicialização da página.
mostrarCardapio();
mostrarCarrinho();
controlarEndereco();
