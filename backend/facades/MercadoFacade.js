class MercadoFacade {
  constructor({ catalogo, listas, produtoPresenter }) {
    this.catalogo = catalogo;
    this.listas = listas;
    this.produtoPresenter = produtoPresenter;
  }

  listarProdutos() {
    return this.catalogo.listar();
  }

  async consultarProduto(id) {
    const linhas = await this.catalogo.buscarDetalhes(id);

    return this.produtoPresenter.apresentarDetalhes(
      linhas
    );
  }

  salvarLista(idCliente, idsProdutos, quantidades) {
    return this.listas.salvar(
      idCliente,
      idsProdutos,
      quantidades
    );
  }

  excluirLista(idCliente) {
    return this.listas.excluir(idCliente);
  }

  consultarLista(idCliente) {
    return this.listas.consultar(idCliente);
  }
}

module.exports = MercadoFacade;