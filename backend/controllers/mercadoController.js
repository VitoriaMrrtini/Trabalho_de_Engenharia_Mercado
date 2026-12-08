const ErroAplicacao =
  require('../services/ErroAplicacao');

module.exports = function criarMercadoController(facade) {
  function falhar(res, erro, campo, mensagem) {
    if (erro instanceof ErroAplicacao) {
      return res.status(erro.status).json({
        [campo]: erro.message
      });
    }

    console.error(mensagem, erro);

    return res.status(500).json({
      [campo]: mensagem
    });
  }

  return {
    async listarProdutos(req, res) {
      try {
        const produtos = await facade.listarProdutos();

        return res.json(produtos);
      } catch (erro) {
        // Mantém a resposta existente nesta refatoração.
        return res.status(500).json({
          error: erro.message
        });
      }
    },

    async consultarProduto(req, res) {
      res.set('Cache-Control', 'no-store');

      try {
        const produto = await facade.consultarProduto(
          req.params.id
        );

        return res.json(produto);
      } catch (erro) {
        return falhar(
          res,
          erro,
          'error',
          'Não foi possível carregar os detalhes do produto.'
        );
      }
    },

    async salvarLista(req, res) {
      try {
        const {
          ids_produtos,
          quantidades
        } = req.body || {};

        await facade.salvarLista(
          req.idClienteAutenticado,
          ids_produtos,
          quantidades
        );

        return res.status(201).json({
          mensagem: 'Lista de produtos salva com sucesso!'
        });
      } catch (erro) {
        return falhar(
          res,
          erro,
          'mensagem',
          'Erro ao salvar a lista de produtos.'
        );
      }
    },

    async excluirLista(req, res) {
      try {
        await facade.excluirLista(
          req.idClienteAutenticado
        );

        return res.status(200).json({
          mensagem:
            'Lista excluída com sucesso! ' +
            'Agora você já pode criar uma nova lista.'
        });
      } catch (erro) {
        return falhar(
          res,
          erro,
          'mensagem',
          'Erro ao excluir a lista de produtos.'
        );
      }
    },

    async consultarLista(req, res) {
      try {
        const lista = await facade.consultarLista(
          req.params.id_cliente
        );

        return res.json(lista);
      } catch (erro) {
        return falhar(
          res,
          erro,
          'mensagem',
          'Erro ao buscar lista.'
        );
      }
    }
  };
};