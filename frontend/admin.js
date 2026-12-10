
const login = document.getElementById("login");
const administracao = document.getElementById("administracao");

const formLogin = document.getElementById("formLogin");
const formSabor = document.getElementById("formSabor");
const formTaxa = document.getElementById("formTaxa");

const listaSabores = document.getElementById("listaSabores");

let tokenAdmin = "";

async function requisicaoAdmin(url, opcoes = {}) {
    const resposta = await fetch(url, {
        ...opcoes,
        headers: {
            "Content-Type": "application/json",
            "x-admin-token": tokenAdmin,
            ...(opcoes.headers || {})
        }
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error(resultado.erro || "Ocorreu um erro.");
    }

    return resultado;
}

function converterParaCentavos(valor) {
    return Math.round(Number(valor) * 100);
}

function formatarPreco(centavos) {
    return (centavos / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}


// Login administrativo.
formLogin.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    tokenAdmin = document.getElementById("token").value;

    try {
        await carregarSabores();

        login.hidden = true;
        administracao.hidden = false;

        document.getElementById("mensagemLogin").textContent = "";

    } catch (erro) {
        tokenAdmin = "";
        document.getElementById("mensagemLogin").textContent = erro.message;
    }
});


// Sair do painel.
document.getElementById("sair").addEventListener("click", () => {
    tokenAdmin = "";

    document.getElementById("token").value = "";

    administracao.hidden = true;
    login.hidden = false;
});


// Consultar e mostrar sabores.
async function carregarSabores() {
    const sabores = await requisicaoAdmin("/api/admin/sabores");

    listaSabores.innerHTML = "";

    if (sabores.length === 0) {
        listaSabores.textContent = "Nenhum sabor cadastrado.";
        return;
    }

    sabores.forEach(sabor => {
        const cartao = document.createElement("article");
        cartao.className = "sabor";

        const titulo = document.createElement("h4");
        titulo.textContent = sabor.nome;

        const status = document.createElement("p");
        status.textContent = sabor.ativo === false
            ? "Desativado"
            : sabor.disponivel
                ? "Disponível"
                : "Indisponível";

        const precoP = document.createElement("p");
        precoP.textContent = `Tamanho P: ${formatarPreco(sabor.precos.P)}`;

        const precoM = document.createElement("p");
        precoM.textContent = `Tamanho M: ${formatarPreco(sabor.precos.M)}`;

        const precoG = document.createElement("p");
        precoG.textContent = `Tamanho G: ${formatarPreco(sabor.precos.G)}`;

        const botoes = document.createElement("div");
        botoes.className = "botoes-sabor";

        if (sabor.ativo !== false) {
            const editar = document.createElement("button");
            editar.className = "botao-editar";
            editar.textContent = "Editar";

            editar.addEventListener("click", () => editarSabor(sabor));

            const disponibilidadeBotao = document.createElement("button");
            disponibilidadeBotao.className = "botao-disponibilidade";
            disponibilidadeBotao.textContent = sabor.disponivel
                ? "Marcar indisponível"
                : "Disponibilizar";

            disponibilidadeBotao.addEventListener("click", () => {
                alterarDisponibilidade(sabor);
            });

            const desativar = document.createElement("button");
            desativar.className = "botao-desativar";
            desativar.textContent = "Desativar sabor";

            desativar.addEventListener("click", () => {
                desativarSabor(sabor);
            });

            botoes.append(editar, disponibilidadeBotao, desativar);

        } else {
            const reativar = document.createElement("button");
            reativar.className = "botao-reativar";
            reativar.textContent = "Reativar sabor";

            reativar.addEventListener("click", () => {
                reativarSabor(sabor);
            });

            botoes.appendChild(reativar);
        }

        cartao.append(
            titulo,
            status,
            precoP,
            precoM,
            precoG,
            botoes
        );

        listaSabores.appendChild(cartao);
    });
}


// Cadastrar sabor.
formSabor.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const mensagem = document.getElementById("mensagemCadastro");

    const nome = document.getElementById("nomeSabor").value;

    const precos = {
        P: converterParaCentavos(document.getElementById("precoP").value),
        M: converterParaCentavos(document.getElementById("precoM").value),
        G: converterParaCentavos(document.getElementById("precoG").value)
    };

    try {
        await requisicaoAdmin("/api/admin/sabores", {
            method: "POST",
            body: JSON.stringify({ nome, precos })
        });

        mensagem.textContent = "Sabor cadastrado com sucesso!";

        formSabor.reset();

        await carregarSabores();

    } catch (erro) {
        mensagem.textContent = erro.message;
    }
});


// Editar sabor e preços.
async function editarSabor(sabor) {
    const nome = prompt("Novo nome do sabor:", sabor.nome);

    if (nome === null) return;

    const precoP = prompt(
        "Novo preço P em reais:",
        (sabor.precos.P / 100).toFixed(2)
    );

    if (precoP === null) return;

    const precoM = prompt(
        "Novo preço M em reais:",
        (sabor.precos.M / 100).toFixed(2)
    );

    if (precoM === null) return;

    const precoG = prompt(
        "Novo preço G em reais:",
        (sabor.precos.G / 100).toFixed(2)
    );

    if (precoG === null) return;

    const valores = [precoP, precoM, precoG].map(Number);

    if (
        !nome.trim() ||
        valores.some(valor => !Number.isFinite(valor) || valor < 0)
    ) {
        alert("Informe um nome e preços válidos.");
        return;
    }

    const precos = {
        P: converterParaCentavos(precoP),
        M: converterParaCentavos(precoM),
        G: converterParaCentavos(precoG)
    };

    try {
        await requisicaoAdmin(`/api/admin/sabores/${sabor.id}`, {
            method: "PATCH",
            body: JSON.stringify({
                nome,
                precos
            })
        });

        alert("Sabor atualizado com sucesso!");

        await carregarSabores();

    } catch (erro) {
        alert(erro.message);
    }
}


// Alterar disponibilidade.
async function alterarDisponibilidade(sabor) {
    const novaDisponibilidade = !sabor.disponivel;

    try {
        await requisicaoAdmin(
            `/api/admin/sabores/${sabor.id}/disponibilidade`,
            {
                method: "PATCH",
                body: JSON.stringify({
                    disponivel: novaDisponibilidade
                })
            }
        );

        await carregarSabores();

    } catch (erro) {
        alert(erro.message);
    }
}


// Desativar sabor sem excluir do banco.
async function desativarSabor(sabor) {
    const confirmar = confirm(
        `Deseja realmente desativar o sabor "${sabor.nome}"? Ele deixará de aparecer no cardápio.`
    );

    if (!confirmar) return;

    try {
        await requisicaoAdmin(
            `/api/admin/sabores/${sabor.id}/desativar`,
            {
                method: "PATCH"
            }
        );

        alert("Sabor desativado com sucesso!");

        await carregarSabores();

    } catch (erro) {
        alert(erro.message);
    }
}


// Reativar sabor desativado.
async function reativarSabor(sabor) {
    const confirmar = confirm(
        `Deseja reativar o sabor "${sabor.nome}"?`
    );

    if (!confirmar) return;

    try {
        await requisicaoAdmin(
            `/api/admin/sabores/${sabor.id}/reativar`,
            {
                method: "PATCH"
            }
        );

        alert("Sabor reativado com sucesso!");

        await carregarSabores();

    } catch (erro) {
        alert(erro.message);
    }
}


// Alterar taxa de entrega.
formTaxa.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const mensagem = document.getElementById("mensagemTaxa");

    const valor = document.getElementById("taxaEntrega").value;
    const taxaEntregaCentavos = converterParaCentavos(valor);

    if (!Number.isFinite(taxaEntregaCentavos) || taxaEntregaCentavos < 0) {
        mensagem.textContent = "Informe uma taxa válida.";
        return;
    }

    try {
        await requisicaoAdmin("/api/admin/configuracoes/entrega", {
            method: "PATCH",
            body: JSON.stringify({
                taxaEntregaCentavos
            })
        });

        mensagem.textContent = "Taxa atualizada com sucesso!";

        formTaxa.reset();

    } catch (erro) {
        mensagem.textContent = erro.message;
    }
});
