import { test, expect } from '../../fixtures/pages';
import { runnerX, validCustomer } from '../../data/testData';

test.describe('Checkout e confirmação', () => {
  test('E2E-07: checkout com dados inválidos bloqueia e exibe os erros de campo', async ({
    productPage,
    cartPage,
    checkoutPage,
  }) => {
    await productPage.goto(runnerX.id);
    await productPage.addAvailableToCart(runnerX.availableSize);
    await productPage.openCart();
    await cartPage.goToCheckout();

    await checkoutPage.fillForm({ name: '', email: 'invalido', cep: '123' });
    await checkoutPage.submitForm();

    await expect(checkoutPage.errorName).toBeVisible();
    await expect(checkoutPage.errorEmail).toBeVisible();
    await expect(checkoutPage.errorCep).toBeVisible();

    // Continua no checkout (nao navegou para a confirmacao).
    await expect(checkoutPage.page).toHaveURL(/\/checkout/);
  });

  test('E2E-08: fluxo feliz — escolher tamanho, checkout válido e confirmação', async ({
    productPage,
    cartPage,
    checkoutPage,
    confirmationPage,
  }) => {
    await productPage.goto(runnerX.id);
    await productPage.addAvailableToCart(runnerX.availableSize);
    await productPage.openCart();
    await cartPage.goToCheckout();

    await checkoutPage.fillForm(validCustomer);
    await checkoutPage.submitForm();

    await expect(confirmationPage.confirmation).toBeVisible();
    await expect(confirmationPage.orderNumber).toContainText('ORD-');
    await expect(confirmationPage.page).toHaveURL(/\/confirmacao\/ORD-/);
  });
});
