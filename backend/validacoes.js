function validarNome(nome) {
    if (typeof nome !== 'string') {
        return false;
    }

    return nome.trim().length >= 3;
}

function validarEmail(email) {
    if (typeof email !== 'string') {
        return false;
    }

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validarListaProdutos(ids_produtos, quantidades) {
    if (
        !Array.isArray(ids_produtos) ||
        !Array.isArray(quantidades) ||
        ids_produtos.length === 0 ||
        ids_produtos.length !== quantidades.length
    ) {
        return false;
    }

    const ids = new Set();

    for (let i = 0; i < ids_produtos.length; i++) {
        const idProd = Number(ids_produtos[i]);
        const qtd = Number(quantidades[i]);

        if (
            !Number.isInteger(idProd) ||
            idProd <= 0 ||
            !Number.isInteger(qtd) ||
            qtd <= 0 ||
            ids.has(idProd)
        ) {
            return false;
        }

        ids.add(idProd);
    }

    return true;
}

module.exports = {
    validarNome,
    validarEmail,
    validarListaProdutos
};