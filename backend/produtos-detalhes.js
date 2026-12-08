const criarMercadoFacade =
  require('./facades/criarMercadoFacade');

const criarMercadoController =
  require('./controllers/mercadoController');

module.exports = function criarConsultaDetalhes(pool) {
  const facade = criarMercadoFacade(pool);
  const controller = criarMercadoController(facade);

  return controller.consultarProduto;
};