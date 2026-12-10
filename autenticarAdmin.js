
function autenticarAdmin(req, res, next) {
    const token = req.headers["x-admin-token"];

    if (!process.env.ADMIN_TOKEN) {
        return res.status(500).json({
            erro: "A senha do administrador não foi configurada."
        });
    }

    if (!token || token !== process.env.ADMIN_TOKEN) {
        return res.status(401).json({
            erro: "Acesso não autorizado."
        });
    }

    next();
}

module.exports = autenticarAdmin;
