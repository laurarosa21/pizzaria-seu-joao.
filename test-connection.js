
const db = require("./connection");

async function testarConexao() {
    try {
        const [resultado] = await db.query("SELECT 1 AS conectado");

        console.log("Conexão com o TiDB realizada com sucesso!");
        console.log(resultado);

    } catch (erro) {
        console.error("Erro ao conectar com o TiDB:");
        console.error(erro.message);

    } finally {
        await db.end();
    }
}

testarConexao();
