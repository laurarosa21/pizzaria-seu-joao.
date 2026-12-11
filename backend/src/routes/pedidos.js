const express = require("express");
const router = express.Router();
const db = require("../database/connection");
const proximoStatus = require("../services/proximoStatus");

const statusPermitidos = [
    "novo",
    "em_preparo",
    "pronto",
    "entregue",
    "retirado"
];

const pagamentosPermitidos = ["pix", "dinheiro", "cartao"];

// Consulta taxa de entrega.
router.get("/taxa-entrega", async (req, res) => {
    try {
        const [linhas] = await db.execute(
            `SELECT taxa_entrega_centavos
             FROM configuracoes
             WHERE id = 1`
        );

        if (!linhas.length) {
            return res.status(404).json({
                erro: "Taxa não encontrada."
            });
        }

        return res.json({
            taxaEntregaCentavos: Number(
                linhas[0].taxa_entrega_centavos
            )
        });
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({
            erro: "Erro ao consultar taxa."
        });
    }
});

// Lista pedidos para a cozinha.
router.get("/", async (req, res) => {
    try {
        let status = req.query.status
            ? req.query.status.split(",").map(item => item.trim())
            : ["novo", "em_preparo", "pronto"];

        if (status.length === 0 ||
            status.some(item => !statusPermitidos.includes(item))) {
            return res.status(400).json({
                erro: "Um ou mais status informados são inválidos."
            });
        }

        const placeholders = status.map(() => "?").join(",");

        const [linhas] = await db.execute(
            `SELECT
                p.id,
                p.nome_cliente,
                p.tipo,
                p.forma_pagamento,
                p.status,
                p.total_centavos,
                p.criado_em AS created_at,
                ip.sabor_id,
                s.nome AS sabor,
                ip.tamanho,
                ip.quantidade
            FROM pedidos p
            INNER JOIN itens_pedido ip ON ip.pedido_id = p.id
            INNER JOIN sabores s ON s.id = ip.sabor_id
            WHERE p.status IN (${placeholders})
            ORDER BY p.criado_em ASC`,
            status
        );

        const pedidos = [];

        for (const linha of linhas) {
            let pedido = pedidos.find(item => item.id === linha.id);

            if (!pedido) {
                pedido = {
                    id: linha.id,
                    nome_cliente: linha.nome_cliente,
                    tipo: linha.tipo,
                    forma_pagamento: linha.forma_pagamento,
                    status: linha.status,
                    total_centavos: linha.total_centavos,
                    created_at: linha.created_at,
                    itens: []
                };

                pedidos.push(pedido);
            }

            pedido.itens.push({
                sabor: linha.sabor,
                tamanho: linha.tamanho,
                quantidade: linha.quantidade
            });
        }

        res.status(200).json(pedidos);

    } catch (erro) {
        console.error("Erro ao consultar pedidos:", erro.message);

        res.status(500).json({
            erro: "Não foi possível consultar os pedidos."
        });
    }
});

// Atualiza status do pedido.
router.patch("/:id/status", async (req, res) => {
    const { status } = req.body;
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            erro: "ID do pedido inválido."
        });
    }

    if (!statusPermitidos.includes(status)) {
        return res.status(400).json({
            erro: "Status informado é inválido."
        });
    }

    let conexao;

    try {
        conexao = await db.getConnection();
        await conexao.beginTransaction();

        const [pedidos] = await conexao.execute(
            `SELECT id, tipo, status
             FROM pedidos
             WHERE id = ?
             FOR UPDATE`,
            [id]
        );

        if (pedidos.length === 0) {
            await conexao.rollback();

            return res.status(404).json({
                erro: "Pedido não encontrado."
            });
        }

        const pedido = pedidos[0];
        const proximo = proximoStatus(pedido.status, pedido.tipo);

        if (!proximo || status !== proximo) {
            await conexao.rollback();

            return res.status(409).json({
                erro: "Essa mudança de status não é permitida.",
                statusAtual: pedido.status,
                proximoStatus: proximo
            });
        }

        await conexao.execute(
            `UPDATE pedidos SET status = ? WHERE id = ?`,
            [status, id]
        );

        await conexao.commit();

        res.status(200).json({
            mensagem: "Status do pedido atualizado!",
            id: pedido.id,
            status
        });

    } catch (erro) {
        if (conexao) await conexao.rollback();

        console.error("Erro ao atualizar pedido:", erro.message);

        res.status(500).json({
            erro: "Não foi possível atualizar o pedido."
        });

    } finally {
        if (conexao) conexao.release();
    }
});

// Cadastra novo pedido.
router.post("/", async (req, res) => {
    const {
        nome,
        telefone,
        tipo,
        endereco,
        itens,
        pagamento
    } = req.body;

    if (
        !nome ||
        !telefone ||
        !tipo ||
        !Array.isArray(itens) ||
        itens.length === 0
    ) {
        return res.status(400).json({
            erro: "Preencha os dados obrigatórios do pedido."
        });
    }

    if (!["entrega", "retirada"].includes(tipo)) {
        return res.status(400).json({
            erro: "Tipo de pedido inválido."
        });
    }

    if (!pagamentosPermitidos.includes(pagamento)) {
        return res.status(400).json({
            erro: "Informe uma forma de pagamento válida."
        });
    }

    if (
        tipo === "entrega" &&
        (typeof endereco !== "string" || !endereco.trim())
    ) {
        return res.status(400).json({
            erro: "Informe o endereço para entrega."
        });
    }

    let conexao;

    try {
        conexao = await db.getConnection();
        await conexao.beginTransaction();

        let subtotal = 0;
        const itensValidados = [];

        for (const item of itens) {
            const saborId = Number(item.saborId);
            const quantidade = Number(item.quantidade);
            const tamanho = item.tamanho;

            if (
                !Number.isInteger(saborId) ||
                !Number.isInteger(quantidade) ||
                quantidade <= 0 ||
                !["P", "M", "G"].includes(tamanho)
            ) {
                await conexao.rollback();

                return res.status(400).json({
                    erro: "Um dos itens do pedido é inválido."
                });
            }

            const [sabores] = await conexao.execute(
                `SELECT id, nome, disponivel, ativo
                 FROM sabores
                 WHERE id = ?
                 FOR UPDATE`,
                [saborId]
            );

            if (sabores.length === 0 || Number(sabores[0].ativo) !== 1) {
                await conexao.rollback();

                return res.status(404).json({
                    erro: "Sabor não encontrado ou desativado."
                });
            }

            if (!sabores[0].disponivel) {
                await conexao.rollback();

                return res.status(409).json({
                    erro: `O sabor ${sabores[0].nome} está indisponível.`
                });
            }

            const [precos] = await conexao.execute(
                `SELECT valor_centavos
                 FROM precos
                 WHERE sabor_id = ? AND tamanho = ?`,
                [saborId, tamanho]
            );

            if (precos.length === 0) {
                await conexao.rollback();

                return res.status(400).json({
                    erro: "Preço não encontrado para esse sabor e tamanho."
                });
            }

            const preco = Number(precos[0].valor_centavos);

            subtotal += preco * quantidade;

            itensValidados.push({
                saborId,
                tamanho,
                quantidade,
                preco
            });
        }

        const [configuracoes] = await conexao.execute(
            `SELECT taxa_entrega_centavos
             FROM configuracoes
             WHERE id = 1`
        );

        const taxaEntrega = tipo === "entrega"
            ? Number(configuracoes[0]?.taxa_entrega_centavos || 0)
            : 0;

        const total = subtotal + taxaEntrega;

        const [resultado] = await conexao.execute(
            `INSERT INTO pedidos
            (nome_cliente, telefone, tipo, endereco,
             forma_pagamento, taxa_entrega_centavos,
             total_centavos, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                nome.trim(),
                telefone.trim(),
                tipo,
                tipo === "entrega" ? endereco.trim() : null,
                pagamento,
                taxaEntrega,
                total,
                "novo"
            ]
        );

        const pedidoId = resultado.insertId;

        for (const item of itensValidados) {
            await conexao.execute(
                `INSERT INTO itens_pedido
                (pedido_id, sabor_id, tamanho, quantidade,
                 preco_unitario_centavos)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    pedidoId,
                    item.saborId,
                    item.tamanho,
                    item.quantidade,
                    item.preco
                ]
            );
        }

        await conexao.commit();

        res.status(201).json({
            mensagem: "Pedido cadastrado com sucesso!",
            pedidoId,
            subtotalCentavos: subtotal,
            taxaEntregaCentavos: taxaEntrega,
            totalCentavos: total,
            pagamento,
            status: "novo"
        });

    } catch (erro) {
        if (conexao) await conexao.rollback();

        console.error("Erro ao cadastrar pedido:", erro.message);

        res.status(500).json({
            erro: "Não foi possível cadastrar o pedido."
        });

    } finally {
        if (conexao) conexao.release();
    }
});

module.exports = router;