
const fs = require("fs");
const path = require("path");

const db = require("./connection");

async function executarArquivo(nomeArquivo) {
    const caminho = path.join(__dirname, nomeArquivo);
    const conteudo = fs.readFileSync(caminho, "utf8");

    const comandos = conteudo
        .split(";")
        .map((comando) => comando.trim())
        .filter((comando) => comando.length > 0);

    for (const comando of comandos) {
        await db.execute(comando);
    }

    console.log(`${nomeArquivo} executado com sucesso!`);
}

async function inicializarBanco() {
    try {
        await executarArquivo("schema.sql");
        await executarArquivo("seed.sql");

        console.log("Banco de dados inicializado!");

    } catch (erro) {
        console.error("Erro ao inicializar banco:", erro.message);
        process.exitCode = 1;

    } finally {
        await db.end();
    }
}

inicializarBanco();
