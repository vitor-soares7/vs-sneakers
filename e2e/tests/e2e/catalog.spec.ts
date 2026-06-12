import { test, expect } from '../../fixtures/pages';

test.describe('Catálogo', () => {
  test('E2E-01: o catálogo renderiza todos os produtos do seed', async ({ catalogPage, request }) => {
    // Fonte da verdade: a propria API. Garante que a UI mostra o mesmo numero de produtos.
    const apiProducts = await (await request.get('/api/products')).json();
    expect(apiProducts.length).toBeGreaterThan(0);

    await catalogPage.goto();
    await expect(catalogPage.cards).toHaveCount(apiProducts.length);

    // Cada card expoe nome, marca e preco.
    const first = catalogPage.cards.first();
    await expect(first.getByTestId('product-card-name')).toBeVisible();
    await expect(first.getByTestId('product-card-brand')).toBeVisible();
    await expect(first.getByTestId('product-card-price')).toBeVisible();
  });
});
