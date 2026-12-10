
function proximoStatus(statusAtual, tipo) {
    if (statusAtual === "novo") {
        return "em_preparo";
    }

    if (statusAtual === "em_preparo") {
        return "pronto";
    }

    if (statusAtual === "pronto") {
        if (tipo === "entrega") {
            return "entregue";
        }

        if (tipo === "retirada") {
            return "retirado";
        }
    }

    return null;
}

module.exports = proximoStatus;
