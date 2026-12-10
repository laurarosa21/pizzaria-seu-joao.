
const express = require("express");
const router = express.Router();

const db = require("../database/connection");

router.get("/", async (req, res) => {
    try {
        const [sabores] = await db.execute(`
            SELECT
                s.id,
                s.nome,
                s.disponivel,
                p.tamanho,
                p.valor_centavos
            FROM sabores s
            INNER JOIN precos p ON s.id = p.sabor_id
            ORDER BY s.id
        `);

        const resultado = [];

        for (const sabor of sabores) {
            let existente = resultado.find(
                (item) => item.id === sabor.id
            );

            if (!existente) {
                existente = {
                    id: sabor.id,
                    nome: sabor.nome,
                    disponivel: Boolean(sabor.disponivel),
                    precos: {}
                };

                resultado.push(existente);
            }

            existente.precos[sabor.tamanho] = sabor.valor_centavos;
        }

        res.status(200).json(resultado);

    } catch (erro) {
        console.error("Erro ao consultar sabores:", erro.message);

        res.status(500).json({
            erro: "Não foi possível consultar os sabores."
        });
    }
});

module.exports = router;
