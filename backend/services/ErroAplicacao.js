class ErroAplicacao extends Error {
  constructor(status, mensagem) {
    super(mensagem);

    this.name = 'ErroAplicacao';
    this.status = status;
  }
}

module.exports = ErroAplicacao;