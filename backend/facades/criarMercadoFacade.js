const MercadoFacade = require('./MercadoFacade');

const CatalogoService =
  require('../services/CatalogoService');

const ListaService =
  require('../services/ListaService');

const produtoPresenter =
  require('../presenters/produtoPresenter');

module.exports = function criarMercadoFacade(pool) {
  return new MercadoFacade({
    catalogo: new CatalogoService(pool),
    listas: new ListaService(pool),
    produtoPresenter
  });
};