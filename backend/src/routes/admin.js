
const express = require("express");
const router = express.Router();

const db = require("../database/connection");
const autenticarAdmin = require("../middleware/autenticarAdmin");

router.use(autenticarAdmin);

const tamanhos = ["P", "M", "G"];

function validarPrecos(precos) {
    if (!precos || typeof precos !== "object") {
        return false;
    }

    return tamanhos.every(tamanho =>
        Number.isInteger(precos[tamanho]) &&
        precos[tamanho] >= 0
    );
}

// GET /api/admin/sabores
router.get("/sabores", async (req, res) => {
    try {
        const [linhas] = await db.execute(`
            SELECT
                s.id,
                s.nome,
                s.disponivel,
                s.ativo,
                p.tamanho,
                p.valor_centavos
            FROM sabores s
            INNER JOIN precos p ON p.sabor_id = s.id
            ORDER BY s.id
        `);

        const sabores = [];

        for (const linha of linhas) {
            let sabor = sabores.find(item => item.id === linha.id);

            if (!sabor) {
                sabor = {
                    id: linha.id,
                    nome: linha.nome,
                    disponivel: Boolean(Number(linha.disponivel)),
                    ativo: Boolean(Number(linha.ativo)),
                    precos: {}
                };

                sabores.push(sabor);
            }

            sabor.precos[linha.tamanho] =
                Number(linha.valor_centavos);
        }

        res.status(200).json(sabores);

    } catch (erro) {
        console.error("Erro ao consultar sabores:", erro.message);
        res.status(500).json({
            erro: "Não foi possível consultar os sabores."
        });
    }
});

// POST /api/admin/sabores
router.post("/sabores", async (req, res) => {
    const { nome, precos } = req.body;

    if (
        typeof nome !== "string" ||
        !nome.trim() ||
        !validarPrecos(precos)
    ) {
        return res.status(400).json({
            erro: "Informe um nome e preços válidos para todos os tamanhos."
        });
    }

    let conexao;

    try {
        conexao = await db.getConnection();
        await conexao.beginTransaction();

        const [resultado] = await conexao.execute(
            `INSERT INTO sabores (nome, disponivel, ativo)
             VALUES (?, TRUE, TRUE)`,
            [nome.trim()]
        );

        const saborId = resultado.insertId;

        for (const tamanho of tamanhos) {
            await conexao.execute(
                `INSERT INTO precos (sabor_id, tamanho, valor_centavos)
                 VALUES (?, ?, ?)`,
                [saborId, tamanho, precos[tamanho]]
            );
        }

        await conexao.commit();

        res.status(201).json({
            mensagem: "Sabor cadastrado com sucesso!",
            id: saborId
        });

    } catch (erro) {
        if (conexao) await conexao.rollback();

        if (erro.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                erro: "Já existe um sabor com esse nome."
            });
        }

        console.error("Erro ao cadastrar sabor:", erro.message);
        res.status(500).json({
            erro: "Não foi possível cadastrar o sabor."
        });

    } finally {
        if (conexao) conexao.release();
    }
});

// PATCH /api/admin/sabores/:id
router.patch("/sabores/:id", async (req, res) => {
    const id = Number(req.params.id);
    const { nome, precos } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ erro: "ID inválido." });
    }

    if (nome === undefined && precos === undefined) {
        return res.status(400).json({
            erro: "Informe o nome ou os preços para atualizar."
        });
    }

    if (
        nome !== undefined &&
        (typeof nome !== "string" || !nome.trim())
    ) {
        return res.status(400).json({ erro: "Nome inválido." });
    }

    if (precos !== undefined && !validarPrecos(precos)) {
        return res.status(400).json({
            erro: "Informe preços válidos em centavos para P, M e G."
        });
    }

    let conexao;

    try {
        conexao = await db.getConnection();
        await conexao.beginTransaction();

        const [sabores] = await conexao.execute(
            "SELECT id FROM sabores WHERE id = ? FOR UPDATE",
            [id]
        );

        if (sabores.length === 0) {
            await conexao.rollback();
            return res.status(404).json({
                erro: "Sabor não encontrado."
            });
        }

        if (nome !== undefined) {
            await conexao.execute(
                "UPDATE sabores SET nome = ? WHERE id = ?",
                [nome.trim(), id]
            );
        }

        if (precos !== undefined) {
            for (const tamanho of tamanhos) {
                const [resultado] = await conexao.execute(
                    `UPDATE precos
                     SET valor_centavos = ?
                     WHERE sabor_id = ? AND tamanho = ?`,
                    [precos[tamanho], id, tamanho]
                );

                if (resultado.affectedRows === 0) {
                    throw new Error(
                        `Preço do tamanho ${tamanho} não encontrado.`
                    );
                }
            }
        }

        await conexao.commit();

        res.status(200).json({
            mensagem: "Sabor atualizado com sucesso!"
        });

    } catch (erro) {
        if (conexao) await conexao.rollback();

        if (erro.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                erro: "Já existe um sabor com esse nome."
            });
        }

        console.error("Erro ao atualizar sabor:", erro.message);
        res.status(500).json({
            erro: "Não foi possível atualizar o sabor."
        });

    } finally {
        if (conexao) conexao.release();
    }
});

// PATCH /api/admin/sabores/:id/disponibilidade
router.patch("/sabores/:id/disponibilidade", async (req, res) => {
    const id = Number(req.params.id);
    const { disponivel } = req.body;

    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        typeof disponivel !== "boolean"
    ) {
        return res.status(400).json({
            erro: "Informe um ID e uma disponibilidade válida."
        });
    }

    try {
        const [resultado] = await db.execute(
            "UPDATE sabores SET disponivel = ? WHERE id = ? AND ativo = 1",
            [disponivel, id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Sabor não encontrado ou desativado."
            });
        }

        res.status(200).json({
            mensagem: disponivel
                ? "Sabor disponibilizado!"
                : "Sabor marcado como indisponível."
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).json({
            erro: "Não foi possível alterar a disponibilidade."
        });
    }
});

// PATCH /api/admin/sabores/:id/desativar
router.patch("/sabores/:id/desativar", async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ erro: "ID inválido." });
    }

    try {
        const [resultado] = await db.execute(
            "UPDATE sabores SET ativo = 0 WHERE id = ?",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Sabor não encontrado."
            });
        }

        res.status(200).json({
            mensagem: "Sabor desativado com sucesso!"
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).json({
            erro: "Não foi possível desativar o sabor."
        });
    }
});

// PATCH /api/admin/sabores/:id/reativar
router.patch("/sabores/:id/reativar", async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            erro: "ID inválido."
        });
    }

    try {
        const [resultado] = await db.execute(
            `UPDATE sabores
             SET ativo = 1, disponivel = 1
             WHERE id = ? AND ativo = 0`,
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Sabor não encontrado ou já está ativo."
            });
        }

        return res.status(200).json({
            mensagem: "Sabor reativado com sucesso!"
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Não foi possível reativar o sabor."
        });
    }
});

// PATCH /api/admin/configuracoes/entrega
router.patch("/configuracoes/entrega", async (req, res) => {
    const { taxaEntregaCentavos } = req.body;

    if (
        !Number.isInteger(taxaEntregaCentavos) ||
        taxaEntregaCentavos < 0
    ) {
        return res.status(400).json({
            erro: "Informe uma taxa de entrega válida em centavos."
        });
    }

    try {
        const [resultado] = await db.execute(
            `UPDATE configuracoes
             SET taxa_entrega_centavos = ?
             WHERE id = 1`,
            [taxaEntregaCentavos]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Configuração de entrega não encontrada."
            });
        }

        res.status(200).json({
            mensagem: "Taxa de entrega atualizada com sucesso!"
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).json({
            erro: "Não foi possível atualizar a taxa."
        });
    }
});

module.exports = router;
