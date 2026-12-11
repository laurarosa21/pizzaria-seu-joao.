
let TAXA_ENTREGA = 0;
let sabores = [];
let carrinho = [];

const NUMERO_PIZZARIA = "5585999999999";

function formatarMoeda(valor) {
    return (valor / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

async function carregarTaxaEntrega() {
    try {
        const resposta = await fetch("/api/pedidos/taxa-entrega");
        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao carregar taxa.");
        }

        TAXA_ENTREGA = Number(dados.taxaEntregaCentavos);
        mostrarCarrinho();

    } catch (erro) {
        console.error("Erro ao carregar taxa:", erro);
    }
}

async function carregarSabores() {
    const lista = document.getElementById("lista-sabores");

    try {
        lista.textContent = "Carregando cardápio...";

        const resposta = await fetch("/api/sabores");

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar o cardápio.");
        }

        const dados = await resposta.json();

        sabores = dados.map(sabor => ({
            id: Number(sabor.id),
            nome: sabor.nome,
            categoria: sabor.categoria || "tradicional",
            disponivel:
                sabor.disponivel === true ||
                Number(sabor.disponivel) === 1,
            precos: {
                P: Number(sabor.precos.P),
                M: Number(sabor.precos.M),
                G: Number(sabor.precos.G)
            }
        }));

        mostrarCardapio();

    } catch (erro) {
        console.error("Erro ao carregar sabores:", erro);
        lista.textContent =
            "Não foi possível carregar o cardápio. Atualize a página.";
    }
}

function mostrarCardapio() {
    const lista = document.getElementById("lista-sabores");
    lista.innerHTML = "";

    sabores.forEach(sabor => {
        const card = document.createElement("div");
        card.className = "pizza";

        card.dataset.categoriaCard = "";
        card.dataset.categoria = sabor.categoria;

        card.innerHTML = `
            <h3>${sabor.nome}</h3>
            <p class="categoria-produto">
                ${sabor.categoria === "tradicional" ? "Tradicional" :
                  sabor.categoria === "especial" ? "Especial" : "Bebida"}
            </p>

            <p>${sabor.disponivel ? "Disponível" : "Esgotado"}</p>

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

            <button id="botao-${sabor.id}" ${!sabor.disponivel ? "disabled" : ""}>
                ${sabor.disponivel ? "Adicionar" : "Indisponível"}
            </button>
        `;

        lista.appendChild(card);

        const tamanho = card.querySelector(`#tamanho-${sabor.id}`);

        tamanho.addEventListener("change", () => {
            document.getElementById(`preco-${sabor.id}`).textContent =
                formatarMoeda(sabor.precos[tamanho.value]);
        });

        card.querySelector(`#botao-${sabor.id}`).addEventListener("click", () => {
            adicionarCarrinho(sabor.id);
        });
    });

    if (sabores.length === 0) {
        lista.textContent = "Nenhum sabor cadastrado.";
    }

    aplicarFiltroCategoria();
}

// Filtro de categorias do cardápio.
let categoriaSelecionada = "todas";

document.querySelectorAll("[data-filtro-categoria]").forEach(botao => {
    botao.addEventListener("click", () => {
        categoriaSelecionada = botao.dataset.filtroCategoria;

        document.querySelectorAll("[data-filtro-categoria]").forEach(item => {
            item.classList.toggle("ativo", item === botao);
        });

        aplicarFiltroCategoria();
    });
});

function aplicarFiltroCategoria() {
    document.querySelectorAll("[data-categoria-card]").forEach(card => {
        const categoria = card.dataset.categoria;

        card.style.display =
            categoriaSelecionada === "todas" ||
            categoria === categoriaSelecionada
                ? ""
                : "none";
    });
}

function adicionarCarrinho(id) {
    const sabor = sabores.find(item => item.id === id);

    if (!sabor || !sabor.disponivel) return;

    const tamanho = document.getElementById(`tamanho-${id}`).value;
    const quantidade = Number(
        document.getElementById(`quantidade-${id}`).value
    );

    if (!Number.isInteger(quantidade) || quantidade < 1) {
        alert("Digite uma quantidade válida.");
        return;
    }

    carrinho.push({
        id: sabor.id,
        nome: sabor.nome,
        tamanho,
        quantidade,
        precoUnitario: sabor.precos[tamanho]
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

    if (tipo === "entrega") {
        total += TAXA_ENTREGA;
    }

    return total;
}

function mostrarCarrinho() {
    const lista = document.getElementById("lista-carrinho");
    lista.innerHTML = "";

    carrinho.forEach((item, indice) => {
        const elemento = document.createElement("div");
        elemento.className = "item-carrinho";

        elemento.innerHTML = `
            <p><strong>${item.nome}</strong></p>
            <p>Tamanho: ${item.tamanho}</p>
            <p>Quantidade: ${item.quantidade}</p>
            <p>Subtotal: ${formatarMoeda(item.precoUnitario * item.quantidade)}</p>
            <button onclick="removerItem(${indice})">Remover</button>
        `;

        lista.appendChild(elemento);
    });

    const tipoSelecionado = document.querySelector(
        'input[name="tipo"]:checked'
    );

    const tipo = tipoSelecionado ? tipoSelecionado.value : "retirada";
    const total = calcularTotal(carrinho, tipo);

    document.getElementById("valor-total").textContent =
        formatarMoeda(total);
}

function controlarEndereco() {
    const tipoSelecionado = document.querySelector(
        'input[name="tipo"]:checked'
    );

    if (!tipoSelecionado) return;

    const campo = document.getElementById("campo-endereco");

    campo.style.display =
        tipoSelecionado.value === "entrega" ? "block" : "none";

    mostrarCarrinho();
}

document.querySelectorAll('input[name="tipo"]').forEach(opcao => {
    opcao.addEventListener("change", controlarEndereco);
});

function formatarTelefone(telefone) {
    let numero = telefone.replace(/\D/g, "");

    if (numero.startsWith("55")) {
        numero = numero.substring(2);
    }

    if (numero.length !== 10 && numero.length !== 11) {
        return null;
    }

    return "55" + numero;
}

// Finaliza o pedido.
document.getElementById("form-pedido").addEventListener("submit", async function(event) {
    event.preventDefault();

    const mensagemErro = document.getElementById("mensagem-erro");
    mensagemErro.textContent = "";

    const nome = document.getElementById("nome").value.trim();

    const telefone = formatarTelefone(
        document.getElementById("telefone").value
    );

    const tipoSelecionado = document.querySelector(
        'input[name="tipo"]:checked'
    );

    const tipo = tipoSelecionado.value;
    const endereco = document.getElementById("endereco").value.trim();
    const pagamento = document.getElementById("pagamento").value;

    if (nome === "") {
        mensagemErro.textContent = "Informe seu nome.";
        return;
    }

    if (!telefone) {
        mensagemErro.textContent = "Informe um telefone válido com DDD.";
        return;
    }

    if (carrinho.length === 0) {
        mensagemErro.textContent = "Adicione pelo menos uma pizza ao carrinho.";
        return;
    }

    if (tipo === "entrega" && endereco === "") {
        mensagemErro.textContent = "Informe o endereço para a entrega.";
        return;
    }

    const janelaWhatsApp = window.open("about:blank", "_blank");

    const itensPedido = carrinho.map(item => ({
        saborId: item.id,
        tamanho: item.tamanho,
        quantidade: item.quantidade
    }));

    try {
        const resposta = await fetch("/api/pedidos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nome,
                telefone,
                tipo,
                endereco: tipo === "entrega" ? endereco : null,
                pagamento,
                itens: itensPedido
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.erro || "Não foi possível registrar o pedido."
            );
        }

        let mensagem = `Olá! Meu nome é ${nome}.\n`;
        mensagem += `Meu telefone: ${telefone}\n\n`;
        mensagem += `Pedido nº ${dados.pedidoId}\n`;
        mensagem += `Meu pedido:\n`;

        carrinho.forEach(item => {
            mensagem += `${item.quantidade}x ${item.nome} - tamanho ${item.tamanho}\n`;
        });

        mensagem += `\nTipo: ${tipo === "entrega" ? "Entrega" : "Retirada"}\n`;
        mensagem += `Pagamento: ${pagamento.toUpperCase()}\n`;

        if (tipo === "entrega") {
            mensagem += `Endereço: ${endereco}\n`;
            mensagem += `Taxa de entrega: ${formatarMoeda(dados.taxaEntregaCentavos)}\n`;
        }

        mensagem += `\nSubtotal: ${formatarMoeda(dados.subtotalCentavos)}`;
        mensagem += `\nTotal: ${formatarMoeda(dados.totalCentavos)}`;

        const link = `https://wa.me/${NUMERO_PIZZARIA}?text=${encodeURIComponent(mensagem)}`;

        if (janelaWhatsApp) {
            janelaWhatsApp.location.href = link;
        } else {
            alert("Pedido registrado! Permita pop-ups no navegador para abrir o WhatsApp.");
        }

        alert(`Pedido nº ${dados.pedidoId} registrado com sucesso!`);

    } catch (erro) {
        if (janelaWhatsApp) janelaWhatsApp.close();

        console.error("Erro ao finalizar pedido:", erro);

        mensagemErro.textContent =
            erro.message || "Erro ao registrar o pedido. Tente novamente.";
    }
});

// Inicialização da página.
carregarSabores();
carregarTaxaEntrega();
mostrarCarrinho();
controlarEndereco();
