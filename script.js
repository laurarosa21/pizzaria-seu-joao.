const sabores = [
    {
        id: 1,
        nome: "Calabresa",
        disponivel: true,
        precos: { P: 3000, M: 4000, G: 5000 }
    },
    {
        id: 2,
        nome: "Mussarela",
        disponivel: true,
        precos: { P: 2500, M: 3500, G: 4500 }
    },
    {
        id: 3,
        nome: "Portuguesa",
        disponivel: true,
        precos: { P: 3200, M: 4200, G: 5200 }
    },
    {
        id: 4,
        nome: "Frango com catupiry",
        disponivel: false,
        precos: { P: 3200, M: 4200, G: 5200 }
    }
];

let carrinho = [];

// Transforma centavos em reais
function formatarMoeda(valor) {
    return (valor / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// Mostra os sabores na página
function mostrarCardapio() {
    const lista = document.getElementById("lista-sabores");

    lista.innerHTML = "";

    sabores.forEach(sabor => {
        const card = document.createElement("div");
        card.classList.add("pizza");

        card.innerHTML = `
            <h3>${sabor.nome}</h3>

            ${sabor.disponivel
                ? `<p>Disponível</p>`
                : `<p class="esgotado">ESGOTADO</p>`
            }

            <label>Tamanho:</label>

            <select id="tamanho-${sabor.id}">
                <option value="P">Pequena</option>
                <option value="M">Média</option>
                <option value="G">Grande</option>
            </select>

            <p>Preço: <span id="preco-${sabor.id}">${formatarMoeda(sabor.precos.P)}</span></p>

            <label>Quantidade:</label>

            <input
                type="number"
                id="quantidade-${sabor.id}"
                value="1"
                min="1"
            >

            <br><br>

            <button
                class="botao-adicionar"
                data-id="${sabor.id}"
                ${!sabor.disponivel ? "disabled" : ""}
            >
                Adicionar
            </button>
        `;

        lista.appendChild(card);

        const tamanho = card.querySelector(`#tamanho-${sabor.id}`);

        tamanho.addEventListener("change", () => {
            const preco = document.getElementById(`preco-${sabor.id}`);
            preco.textContent = formatarMoeda(sabor.precos[tamanho.value]);
        });
    });

    document.querySelectorAll(".botao-adicionar").forEach(botao => {
        botao.addEventListener("click", () => {
            const id = Number(botao.dataset.id);
            adicionarCarrinho(id);
        });
    });
}

// Adiciona uma pizza ao carrinho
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
        alert("Informe uma quantidade válida.");
        return;
    }

    const preco = sabor.precos[tamanho];

    carrinho.push({
        id: id,
        nome: sabor.nome,
        tamanho: tamanho,
        quantidade: quantidade,
        preco: preco
    });

    mostrarCarrinho();
}

// Calcula o total do carrinho
function calcularTotal() {
    let total = 0;

    carrinho.forEach(item => {
        total += item.preco * item.quantidade;
    });

    return total;
}

// Mostra os itens do carrinho
function mostrarCarrinho() {
    const lista = document.getElementById("lista-carrinho");

    lista.innerHTML = "";

    if (carrinho.length === 0) {
        lista.innerHTML = "<p>Seu carrinho está vazio.</p>";
    }

    carrinho.forEach((item, indice) => {
        const elemento = document.createElement("div");
        elemento.classList.add("item-carrinho");

        const subtotal = item.preco * item.quantidade;

        elemento.innerHTML = `
            <p><strong>${item.nome}</strong></p>
            <p>Tamanho: ${item.tamanho}</p>
            <p>Quantidade: ${item.quantidade}</p>
            <p>Subtotal: ${formatarMoeda(subtotal)}</p>

            <button class="botao-remover" data-indice="${indice}">
                Remover
            </button>
        `;

        lista.appendChild(elemento);
    });

    document.getElementById("valor-total").textContent =
        formatarMoeda(calcularTotal());

    document.querySelectorAll(".botao-remover").forEach(botao => {
        botao.addEventListener("click", () => {
            const indice = Number(botao.dataset.indice);

            carrinho.splice(indice, 1);

            mostrarCarrinho();
        });
    });
}

// Inicia a página
mostrarCardapio();
mostrarCarrinho();