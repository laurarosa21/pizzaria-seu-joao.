
const listaPedidos = document.getElementById("listaPedidos");
const atualizacao = document.getElementById("atualizacao");

function formatarStatus(status) {
    const nomes = {
        novo: "Novo",
        em_preparo: "Em preparo",
        pronto: "Pronto",
        entregue: "Entregue",
        retirado: "Retirado"
    };

    return nomes[status] || status;
}

function proximoStatus(status, tipo) {
    if (status === "novo") {
        return "em_preparo";
    }

    if (status === "em_preparo") {
        return "pronto";
    }

    if (status === "pronto") {
        return tipo === "entrega" ? "entregue" : "retirado";
    }

    return null;
}

function formatarData(data) {
    return new Date(data).toLocaleString("pt-BR");
}

async function carregarPedidos() {
    try {
        const resposta = await fetch(
            "/api/pedidos?status=novo,em_preparo,pronto"
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os pedidos.");
        }

        const pedidos = await resposta.json();

        listaPedidos.innerHTML = "";

        if (pedidos.length === 0) {
            listaPedidos.innerHTML = `
                <p class="vazio">Nenhum pedido aguardando preparo.</p>
            `;

            atualizacao.textContent = "Atualizado agora";
            return;
        }

        pedidos.forEach(pedido => {
            const proximo = proximoStatus(pedido.status, pedido.tipo);

            const itensHTML = pedido.itens.map(item => `
                <p>
                    <strong>${item.quantidade}x</strong>
                    ${item.sabor} — Tamanho ${item.tamanho}
                </p>
            `).join("");

            const cartao = document.createElement("article");
            cartao.className = "pedido";

            const cabecalho = document.createElement("div");
            cabecalho.className = "pedido-cabecalho";

            const titulo = document.createElement("h3");
            titulo.textContent = `Pedido #${pedido.id}`;

            const status = document.createElement("span");
            status.className = "status";
            status.textContent = formatarStatus(pedido.status);

            cabecalho.append(titulo, status);

            const cliente = document.createElement("p");
            cliente.className = "informacao";
            cliente.textContent = `Cliente: ${pedido.nome_cliente}`;

            const tipo = document.createElement("p");
            tipo.className = "informacao";
            tipo.textContent = pedido.tipo === "entrega"
                ? "Modalidade: Entrega"
                : "Modalidade: Retirada";

            const horario = document.createElement("p");
            horario.className = "informacao";
            horario.textContent = `Recebido em: ${formatarData(pedido.created_at)}`;

            const itens = document.createElement("div");
            itens.className = "itens";
            itens.innerHTML = itensHTML;

            cartao.append(cabecalho, cliente, tipo, horario, itens);

            if (proximo) {
                const botao = document.createElement("button");
                botao.className = "botao-avancar";
                botao.textContent = `Avançar para: ${formatarStatus(proximo)}`;

                botao.addEventListener("click", () => {
                    atualizarStatus(pedido.id, proximo, botao);
                });

                cartao.appendChild(botao);
            }

            listaPedidos.appendChild(cartao);
        });

        atualizacao.textContent = "Atualizado agora";

    } catch (erro) {
        console.error(erro);
        atualizacao.textContent = "Erro ao atualizar pedidos.";
    }
}

async function atualizarStatus(id, novoStatus, botao) {
    botao.disabled = true;
    botao.textContent = "Atualizando...";

    try {
        const resposta = await fetch(`/api/pedidos/${id}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                status: novoStatus
            })
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.erro || "Erro ao atualizar pedido.");
        }

        await carregarPedidos();

    } catch (erro) {
        alert(erro.message);
        botao.disabled = false;
        botao.textContent = `Avançar para: ${formatarStatus(novoStatus)}`;
    }
}

// Primeira consulta.
carregarPedidos();

// Atualiza a lista automaticamente a cada 5 segundos.
setInterval(carregarPedidos, 5000);
