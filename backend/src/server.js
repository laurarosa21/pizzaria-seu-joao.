
const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, "../../.env")
});

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

const origensPermitidas = [
    "https://pizzaria-seu-joao-gc00.onrender.com",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: function (origem, callback) {
        if (!origem || origensPermitidas.includes(origem)) {
            return callback(null, true);
        }

        console.error("Origem bloqueada:", origem);
        return callback(new Error("Origem não autorizada pelo servidor."));
    }
}));

app.use(express.json());

app.use(express.static(
    path.join(__dirname, "../../frontend")
));

const saboresRoutes = require("./routes/sabores");
const pedidosRoutes = require("./routes/pedidos");
const adminRoutes = require("./routes/admin");

app.use("/api/sabores", saboresRoutes);
app.use("/api/pedidos", pedidosRoutes);
app.use("/api/admin", adminRoutes);

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        mensagem: "Servidor funcionando!"
    });
});

app.get("/healthz", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.get("/api", (req, res) => {
    res.status(200).json({
        mensagem: "API funcionando!"
    });
});

app.use((req, res) => {
    res.status(404).json({
        erro: "Rota não encontrada."
    });
});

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

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
