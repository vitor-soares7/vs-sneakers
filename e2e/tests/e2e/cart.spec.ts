import { test, expect } from '../../fixtures/pages';
import { runnerX } from '../../data/testData';

test.describe('Carrinho', () => {
  test('E2E-03: adicionar com tamanho incrementa o contador e exibe o item com o tamanho', async ({
    productPage,
    cartPage,
  }) => {
    await productPage.goto(runnerX.id);
    await productPage.addAvailableToCart(runnerX.availableSize);

    await expect(productPage.cartCount).toHaveText('1');

    await productPage.openCart();
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.itemAt(0).getByTestId('cart-item-size')).toContainText(
      String(runnerX.availableSize),
    );
  });

  test('E2E-04: alterar a quantidade recalcula o subtotal', async ({ productPage, cartPage }) => {
    await productPage.goto(runnerX.id);
    await productPage.addAvailableToCart(runnerX.availableSize);
    await productPage.openCart();

    // 1 unidade => 399,90
    await expect(cartPage.subtotal).toContainText('399,90');

    // 2 unidades => 799,80
    await cartPage.setItemQuantity(0, 2);
    await expect(cartPage.subtotal).toContainText('799,80');
  });

  test('E2E-05: remover item atualiza o carrinho e zera o contador', async ({
    productPage,
    cartPage,
  }) => {
    await productPage.goto(runnerX.id);
    await productPage.addAvailableToCart(runnerX.availableSize);
    await productPage.openCart();

    await expect(cartPage.items).toHaveCount(1);

    await cartPage.removeItem(0);

    await expect(cartPage.items).toHaveCount(0);
    await expect(cartPage.empty).toBeVisible();
    await expect(cartPage.cartCount).toHaveText('0');
  });

  test('E2E-06: cupom PRIMEIRA10 aplica desconto e EXPIRADO mostra erro', async ({
    productPage,
    cartPage,
  }) => {
    await productPage.goto(runnerX.id);
    await productPage.addAvailableToCart(runnerX.availableSize);
    await productPage.openCart();

    // Cupom valido -> desconto visivel.
    await cartPage.applyCoupon('PRIMEIRA10');
    await expect(cartPage.discount).toBeVisible();
    await expect(cartPage.couponMessage).toContainText('PRIMEIRA10');

    // Cupom expirado -> mensagem de erro e desconto removido.
    await cartPage.applyCoupon('EXPIRADO');
    await expect(cartPage.couponMessage).toContainText('expirado');
    await expect(cartPage.discount).toHaveCount(0);
  });
});
