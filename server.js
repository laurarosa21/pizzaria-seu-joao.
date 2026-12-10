
const path = require("path");

// Carrega o .env da pasta principal do projeto.
require("dotenv").config({
    path: path.resolve(__dirname, "../../.env")
});

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// Endereços autorizados a acessar a API.
const origensPermitidas = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: function (origem, callback) {
        // Permite ferramentas sem origem, como alguns clientes de API.
        if (!origem || origensPermitidas.includes(origem)) {
            return callback(null, true);
        }

        return callback(
            new Error("Origem não autorizada pelo servidor.")
        );
    }
}));

app.use(express.json());

// Disponibiliza os arquivos do frontend na execução local.
app.use(express.static(
    path.join(__dirname, "../../frontend")
));

// Importação das rotas.
const saboresRoutes = require("./routes/sabores");
const pedidosRoutes = require("./routes/pedidos");
const adminRoutes = require("./routes/admin");

// Rotas da API.
app.use("/api/sabores", saboresRoutes);
app.use("/api/pedidos", pedidosRoutes);
app.use("/api/admin", adminRoutes);

// Verificação de funcionamento.
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        mensagem: "Servidor da Pizzaria do Seu João funcionando!"
    });
});

app.get("/api", (req, res) => {
    res.status(200).json({
        mensagem: "API da Pizzaria do Seu João funcionando!"
    });
});

// Tratamento de rotas inexistentes.
app.use((req, res) => {
    res.status(404).json({
        erro: "Rota não encontrada."
    });
});

// Tratamento de erros.
app.use((erro, req, res, next) => {
    console.error("Erro no servidor:", erro.message);

    if (erro.message === "Origem não autorizada pelo servidor.") {
        return res.status(403).json({
            erro: "Origem não autorizada."
        });
    }

    res.status(500).json({
        erro: "Erro interno do servidor."
    });
});

// Inicialização.
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
