const { test, expect } = require('@playwright/test');

test('CT-E2E-03 - Adicionar produto ao carrinho', async ({ page }) => {
  // Realiza login
  await page.goto('/frontend/login.html');

  await page.locator('#email').fill(process.env.E2E_EMAIL);
  await page.locator('#senha').fill(process.env.E2E_SENHA);

  await page.locator('button[type="submit"]').click();

  await expect(page).toHaveURL(/pagina_produto\.html$/);

  // Aguarda os produtos serem carregados
  await expect(page.locator('#listaProdutos .card').first())
    .toBeVisible();

  // Localiza um produto disponível
  const cardDisponivel = page.locator('#listaProdutos .card')
    .filter({ has: page.locator('.botao-comprar') })
    .first();

  await expect(cardDisponivel).toBeVisible();

  // Guarda o nome do produto
  const nomeProduto = await cardDisponivel.locator('h3').textContent();

  // Localiza o cartão pelo nome, sem depender dos botões
  const card = page.getByRole('heading', {
    name: nomeProduto.trim(),
    exact: true
  }).locator('..');

  // Adiciona ao carrinho
  await card.locator('.botao-comprar').click();

  // Verifica a quantidade
  await expect(card.locator('.quantidade')).toHaveText('1');

  // Verifica o contador
  await expect(page.locator('#contadorCarrinho')).toHaveText('1');

  // Verifica o localStorage
  const carrinho = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('mercadoLobatoCarrinho'))
  );

  expect(carrinho).toHaveLength(1);
  expect(carrinho[0].quantidade).toBe(1);
  expect(carrinho[0].nome).toBe(nomeProduto.trim());
});

test.beforeEach(async ({ request }) => {
  const login = await request.post('http://localhost:3000/login', {
    data: { email: 'EMAIL_DO_TESTE', senha: 'SENHA_DO_TESTE' }
  });
  const { token } = await login.json();

  // 200 se existia lista, 404 se não existia: os dois servem
  await request.delete('http://localhost:3000/api/lista-produto', {
    headers: { Authorization: `Bearer ${token}` }
  });
});

test('CT-E2E-04 - Confirmar e persistir lista de compras', async ({ page }) => {
  // 1. Realiza login
  await page.goto('/frontend/login.html');

  await page.locator('#email').fill(process.env.E2E_EMAIL);
  await page.locator('#senha').fill(process.env.E2E_SENHA);

  await page.locator('button[type="submit"]').click();

  await expect(page).toHaveURL(/pagina_produto\.html$/);

  // 2. Aguarda os produtos
  await expect(page.locator('#listaProdutos .card').first())
    .toBeVisible();

  // 3. Seleciona um produto disponível
  const card = page.locator('#listaProdutos .card')
    .filter({ has: page.locator('.botao-comprar') })
    .first();

  const nomeProduto = (await card.locator('h3').textContent()).trim();

  // 4. Adiciona o produto ao carrinho
  await card.locator('.botao-comprar').click();

  await expect(page.locator('#contadorCarrinho')).toHaveText('1');

  // 5. Abre a lista de compras
  await page.locator('a[aria-label="Abrir carrinho"]').click();

  await expect(page).toHaveURL(/lista\.html$/);
  await expect(page.locator('#containerItens'))
    .toContainText(nomeProduto);

  // 6. Prepara a captura das respostas da API
  const respostaPostPromise = page.waitForResponse(response =>
    response.url().endsWith('/api/lista-produto') &&
    response.request().method() === 'POST'
  );

  const respostaGetPromise = page.waitForResponse(response =>
    /\/api\/lista-produto\/\d+$/.test(response.url()) &&
    response.request().method() === 'GET'
  );

  // 7. Confirma a lista
  await page.locator('#btnConfirmar').click();

  const respostaPost = await respostaPostPromise;
  expect(respostaPost.status()).toBe(201);

  // 8. Verifica a consulta da lista salva
  const respostaGet = await respostaGetPromise;
  expect(respostaGet.status()).toBe(200);

  const listaSalva = await respostaGet.json();

  expect(listaSalva).toHaveLength(1);
  expect(listaSalva[0].nome).toBe(nomeProduto);
  expect(Number(listaSalva[0].quantidade)).toBe(1);

  // 9. Verifica a mensagem de sucesso
  await expect(page.locator('#alertaLista'))
    .toContainText('Lista de produtos salva com sucesso!');

  // 10. Verifica se o produto continua aparecendo na lista
  await expect(page.locator('#containerItens'))
    .toContainText(nomeProduto);

  // 11. Recarrega a página para verificar a persistência no banco
  await page.reload();

  await expect(page.locator('#containerItens'))
    .toContainText(nomeProduto);

  await expect(page.locator('#btnDeletarLista'))
    .toBeVisible();
});


test('CT-E2E-05 - Excluir lista de compras de forma independente', async ({ page }) => {
  // 1. Fazer login
  await page.goto('/frontend/login.html');

  await page.locator('#email').fill(process.env.E2E_EMAIL);
  await page.locator('#senha').fill(process.env.E2E_SENHA);
  await page.locator('button[type="submit"]').click();

  await expect(page).toHaveURL(/pagina_produto\.html/);

  // 2. Obter o token de autenticação
  const token = await page.evaluate(() => {
    return sessionStorage.getItem('token');
  });

  expect(token).toBeTruthy();

  // 3. Limpar uma eventual lista anterior
  const limpeza = await page.request.delete(
    'http://localhost:3000/api/lista-produto',
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  expect([200, 404]).toContain(limpeza.status());

  // 4. Adicionar um produto pela interface
  await page.goto('/frontend/pagina_produto.html');

  const primeiroBotao = page.locator('.botao-comprar').first();
  await expect(primeiroBotao).toBeVisible();

  const nomeProduto = await page
    .locator('.card')
    .filter({ has: page.locator('.botao-comprar') })
    .first()
    .locator('h3')
    .innerText();

  const card = page.getByRole('heading', {
    name: nomeProduto.trim(),
    exact: true,
  }).locator('..');

  await card.locator('.botao-comprar').click();

  await expect(card.locator('.quantidade')).toHaveText('1');

  // 5. Abrir a lista e salvar no banco
  await page.locator('a[aria-label="Abrir carrinho"]').click();

  await expect(page.locator('#containerItens'))
    .toContainText(nomeProduto.trim());

  const respostaPost = page.waitForResponse((response) => {
    return (
      response.url().includes('/api/lista-produto') &&
      response.request().method() === 'POST'
    );
  });

  const respostaGet = page.waitForResponse((response) => {
    return (
      response.url().includes('/api/lista-produto/') &&
      response.request().method() === 'GET'
    );
  });

  await page.locator('#btnConfirmar').click();

  const postResponse = await respostaPost;
  const getResponse = await respostaGet;

  expect(postResponse.status()).toBe(201);
  expect(getResponse.status()).toBe(200);

  await expect(page.locator('#btnDeletarLista')).toBeVisible();

  // 6. Excluir a lista pela interface
  const respostaDelete = page.waitForResponse((response) => {
    return (
      response.url().includes('/api/lista-produto') &&
      response.request().method() === 'DELETE'
    );
  });

  await page.locator('#btnDeletarLista').click();

  const deleteResponse = await respostaDelete;

  expect(deleteResponse.status()).toBe(200);

  await expect(page.locator('#alertaLista'))
    .toContainText('Lista excluída com sucesso!');

  await expect(page.locator('#containerItens'))
    .toContainText('Sua lista está vazia.');

  await expect(page.locator('#btnDeletarLista')).toBeHidden();

  // 7. Confirmar a exclusão após recarregar
  const respostaGetFinal = page.waitForResponse((response) => {
    return (
      response.url().includes('/api/lista-produto/') &&
      response.request().method() === 'GET'
    );
  });

  await page.reload();

  const getFinal = await respostaGetFinal;

  expect(getFinal.status()).toBe(200);
  expect(await getFinal.json()).toEqual([]);

  await expect(page.locator('#btnConfirmar')).toBeVisible();
});
