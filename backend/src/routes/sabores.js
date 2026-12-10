
const express = require("express");
const router = express.Router();

const db = require("../database/connection");

// GET /api/sabores
// Busca apenas os sabores ativos.
router.get("/", async (req, res) => {
    try {
        const [linhas] = await db.execute(`
            SELECT
                s.id,
                s.nome,
                s.disponivel,
                p.tamanho,
                p.valor_centavos
            FROM sabores s
            INNER JOIN precos p ON s.id = p.sabor_id
            WHERE s.ativo = 1
            ORDER BY s.id
        `);

        const resultado = [];

        for (const linha of linhas) {
            let sabor = resultado.find(
                item => item.id === linha.id
            );

            if (!sabor) {
                sabor = {
                    id: linha.id,
                    nome: linha.nome,
                    disponivel:
                        linha.disponivel === true ||
                        Number(linha.disponivel) === 1,
                    precos: {}
                };

                resultado.push(sabor);
            }

            sabor.precos[linha.tamanho] =
                Number(linha.valor_centavos);
        }

        res.status(200).json(resultado);

    } catch (erro) {
        console.error(
            "Erro ao consultar sabores:",
            erro.message
        );

        res.status(500).json({
            erro: "Não foi possível consultar sabores."
        });
    }
});

module.exports = router;
