const { test, expect } = require('@playwright/test');

test('CT-E2E-01 - Login com credenciais válidas', async ({ page }) => {

    // 1. Acessar a página de login
    await page.goto('/frontend/login.html');

    // 2. Preencher as credenciais
    await page.locator('#email').fill(process.env.E2E_EMAIL);
    await page.locator('#senha').fill(process.env.E2E_SENHA);

    // 3. Preparar a captura da resposta do backend
    const respostaLogin = page.waitForResponse(response =>
        response.url().endsWith('/login') &&
        response.request().method() === 'POST'
    );

    // 4. Realizar login
    await page.locator('button[type="submit"]').click();

    // 5. Verificar resposta HTTP
    const resposta = await respostaLogin;

    expect(resposta.status()).toBe(200);

    // 6. Verificar mensagem de sucesso
    await expect(page.locator('#alerta'))
        .toContainText('Login realizado com sucesso!');

    // 7. Verificar redirecionamento
    await expect(page)
        .toHaveURL(/pagina_produto\.html$/);

    // 8. Verificar token de autenticação
    const token = await page.evaluate(() =>
        sessionStorage.getItem('token')
    );

    expect(token).toBeTruthy();

});

// test('CT-E2E-02 - Login com senha incorreta', async ({ page }) => {

//     // 1. Acessar a página de login
//     await page.goto('/frontend/login.html');

//     // 2. Preencher credenciais
//     await page.locator('#email').fill(process.env.E2E_EMAIL);
//     await page.locator('#senha').fill('SenhaIncorreta123!');

//     // 3. Preparar captura da resposta
//     const respostaLogin = page.waitForResponse(response =>
//         response.url().endsWith('/login') &&
//         response.request().method() === 'POST'
//     );

//     // 4. Tentar realizar login
//     await page.locator('button[type="submit"]').click();

//     const resposta = await respostaLogin;

//     // 5. Verificar resposta HTTP
//     expect(resposta.status()).toBe(401);

//     // 6. Verificar mensagem de erro
//     await expect(page.locator('#alerta'))
//         .toBeVisible();

//     await expect(page.locator('#alerta'))
//         .toContainText('E-mail ou senha incorretos.');

//     // 7. Verificar que permanece na página de login
//     await expect(page)
//         .toHaveURL(/login\.html$/);

//     // 8. Verificar ausência de token
//     const token = await page.evaluate(() =>
//         sessionStorage.getItem('token')
//     );

//     expect(token).toBeNull();

// });

test('CT-E2E-02 - Login com senha incorreta', async ({ page }) => {
    await page.goto('/frontend/login.html');

    await page.locator('#email').fill(process.env.E2E_EMAIL);
    await page.locator('#senha').fill('SenhaIncorreta123!');

    const respostaLogin = page.waitForResponse(response =>
        response.url().endsWith('/login') &&
        response.request().method() === 'POST'
    );

    await page.locator('button[type="submit"]').click();

    const resposta = await respostaLogin;

    expect(resposta.status()).toBe(401);

    await expect(page.locator('#alerta')).toBeVisible();
    await expect(page.locator('#alerta'))
        .toContainText('E-mail ou senha incorretos.');

    await expect(page).toHaveURL(/login\.html$/);

    const token = await page.evaluate(() =>
        sessionStorage.getItem('token')
    );

    expect(token).toBeNull();
});