function validarNome(nome) {
    nome = nome.trim();

    if (nome === "") {
        return false;
    }

    if (nome.length < 3) {
        return false;
    }

    return true;
}

module.exports = { validarNome };