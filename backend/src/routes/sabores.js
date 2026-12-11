
const express = require("express");
const router = express.Router();
const db = require("../database/connection");

router.get("/", async (req, res) => {
    try {
        const [linhas] = await db.execute(`
            SELECT
                s.id,
                s.nome,
                s.categoria,
                s.disponivel,
                p.tamanho,
                p.valor_centavos
            FROM sabores s
            INNER JOIN precos p ON p.sabor_id = s.id
            WHERE s.ativo = 1
            ORDER BY
                FIELD(s.categoria, 'tradicional', 'especial', 'bebida'),
                s.nome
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
                    precos: {}
                };
                sabores.push(sabor);
            }

            sabor.precos[linha.tamanho] =
                Number(linha.valor_centavos);
        }

        res.json(sabores);
    } catch (erro) {
        console.error("Erro ao consultar cardápio:", erro);
        res.status(500).json({
            erro: "Não foi possível carregar o cardápio."
        });
    }
});

module.exports = router;
