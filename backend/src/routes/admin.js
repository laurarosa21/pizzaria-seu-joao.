
const express = require("express");
const router = express.Router();

const db = require("../database/connection");
const autenticarAdmin = require("../middleware/autenticarAdmin");

router.use(autenticarAdmin);

const tamanhos = ["P", "M", "G"];
const categoriasPermitidas = [
    "tradicional",
    "especial",
    "bebida"
];

function validarPrecos(precos) {
    if (!precos || typeof precos !== "object") return false;

    return tamanhos.every(tamanho =>
        Number.isInteger(precos[tamanho]) &&
        precos[tamanho] >= 0
    );
}

// GET /api/admin/sabores
router.get("/sabores", async (req, res) => {
    try {
        const [linhas] = await db.execute(`
            SELECT s.id, s.nome, s.categoria, s.disponivel,
                   s.ativo, p.tamanho, p.valor_centavos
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
                    categoria: linha.categoria,
                    disponivel: Boolean(Number(linha.disponivel)),
                    ativo: Boolean(Number(linha.ativo)),
                    precos: {}
                };
                sabores.push(sabor);
            }

            sabor.precos[linha.tamanho] =
                Number(linha.valor_centavos);
        }

        res.json(sabores);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao consultar sabores." });
    }
});

// POST /api/admin/sabores
router.post("/sabores", async (req, res) => {
    const { nome, categoria = "tradicional", precos } = req.body;

    if (
        typeof nome !== "string" ||
        !nome.trim() ||
        !categoriasPermitidas.includes(categoria) ||
        !validarPrecos(precos)
    ) {
        return res.status(400).json({
            erro: "Informe nome, categoria e preços válidos."
        });
    }

    let conexao;

    try {
        conexao = await db.getConnection();
        await conexao.beginTransaction();

        const [resultado] = await conexao.execute(
            `INSERT INTO sabores
             (nome, categoria, disponivel, ativo)
             VALUES (?, ?, TRUE, TRUE)`,
            [nome.trim(), categoria]
        );

        const saborId = resultado.insertId;

        for (const tamanho of tamanhos) {
            await conexao.execute(
                `INSERT INTO precos
                 (sabor_id, tamanho, valor_centavos)
                 VALUES (?, ?, ?)`,
                [saborId, tamanho, precos[tamanho]]
            );
        }

        await conexao.commit();

        res.status(201).json({
            mensagem: "Produto cadastrado com sucesso!",
            id: saborId
        });
    } catch (erro) {
        if (conexao) await conexao.rollback();

        if (erro.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                erro: "Já existe um produto com esse nome."
            });
        }

        console.error(erro);
        res.status(500).json({ erro: "Erro ao cadastrar produto." });
    } finally {
        if (conexao) conexao.release();
    }
});

// PATCH /api/admin/sabores/:id
router.patch("/sabores/:id", async (req, res) => {
    const id = Number(req.params.id);
    const { nome, categoria, precos } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ erro: "ID inválido." });
    }

    if (
        nome === undefined &&
        categoria === undefined &&
        precos === undefined
    ) {
        return res.status(400).json({
            erro: "Informe algum dado para atualizar."
        });
    }

    if (nome !== undefined &&
        (typeof nome !== "string" || !nome.trim())) {
        return res.status(400).json({ erro: "Nome inválido." });
    }

    if (categoria !== undefined &&
        !categoriasPermitidas.includes(categoria)) {
        return res.status(400).json({ erro: "Categoria inválida." });
    }

    if (precos !== undefined && !validarPrecos(precos)) {
        return res.status(400).json({ erro: "Preços inválidos." });
    }

    let conexao;

    try {
        conexao = await db.getConnection();
        await conexao.beginTransaction();

        const [existente] = await conexao.execute(
            "SELECT id FROM sabores WHERE id = ? FOR UPDATE",
            [id]
        );

        if (!existente.length) {
            await conexao.rollback();
            return res.status(404).json({ erro: "Produto não encontrado." });
        }

        if (nome !== undefined) {
            await conexao.execute(
                "UPDATE sabores SET nome = ? WHERE id = ?",
                [nome.trim(), id]
            );
        }

        if (categoria !== undefined) {
            await conexao.execute(
                "UPDATE sabores SET categoria = ? WHERE id = ?",
                [categoria, id]
            );
        }

        if (precos !== undefined) {
            for (const tamanho of tamanhos) {
                await conexao.execute(
                    `UPDATE precos SET valor_centavos = ?
                     WHERE sabor_id = ? AND tamanho = ?`,
                    [precos[tamanho], id, tamanho]
                );
            }
        }

        await conexao.commit();
        res.json({ mensagem: "Produto atualizado com sucesso!" });
    } catch (erro) {
        if (conexao) await conexao.rollback();

        if (erro.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                erro: "Já existe um produto com esse nome."
            });
        }

        console.error(erro);
        res.status(500).json({ erro: "Erro ao atualizar produto." });
    } finally {
        if (conexao) conexao.release();
    }
});

// Alterar disponibilidade
router.patch("/sabores/:id/disponibilidade", async (req, res) => {
    const id = Number(req.params.id);
    const { disponivel } = req.body;

    if (!Number.isInteger(id) || id <= 0 ||
        typeof disponivel !== "boolean") {
        return res.status(400).json({ erro: "Dados inválidos." });
    }

    try {
        const [resultado] = await db.execute(
            "UPDATE sabores SET disponivel = ? WHERE id = ? AND ativo = 1",
            [disponivel, id]
        );

        if (!resultado.affectedRows) {
            return res.status(404).json({ erro: "Produto não encontrado." });
        }

        res.json({ mensagem: "Disponibilidade atualizada." });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao alterar disponibilidade." });
    }
});

// Desativar
router.patch("/sabores/:id/desativar", async (req, res) => {
    try {
        const [resultado] = await db.execute(
            "UPDATE sabores SET ativo = 0 WHERE id = ?",
            [Number(req.params.id)]
        );

        if (!resultado.affectedRows) {
            return res.status(404).json({ erro: "Produto não encontrado." });
        }

        res.json({ mensagem: "Produto desativado." });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao desativar produto." });
    }
});

// Reativar
router.patch("/sabores/:id/reativar", async (req, res) => {
    try {
        const [resultado] = await db.execute(
            `UPDATE sabores SET ativo = 1, disponivel = 1
             WHERE id = ? AND ativo = 0`,
            [Number(req.params.id)]
        );

        if (!resultado.affectedRows) {
            return res.status(404).json({ erro: "Produto não encontrado ou já ativo." });
        }

        res.json({ mensagem: "Produto reativado." });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao reativar produto." });
    }
});

// Taxa de entrega
router.patch("/configuracoes/entrega", async (req, res) => {
    const { taxaEntregaCentavos } = req.body;

    if (!Number.isInteger(taxaEntregaCentavos) ||
        taxaEntregaCentavos < 0) {
        return res.status(400).json({ erro: "Taxa inválida." });
    }

    try {
        const [resultado] = await db.execute(
            `UPDATE configuracoes
             SET taxa_entrega_centavos = ?
             WHERE id = 1`,
            [taxaEntregaCentavos]
        );

        if (!resultado.affectedRows) {
            return res.status(404).json({ erro: "Configuração não encontrada." });
        }

        res.json({ mensagem: "Taxa atualizada." });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao atualizar taxa." });
    }
});

module.exports = router;
