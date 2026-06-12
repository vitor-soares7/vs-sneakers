import { test, expect } from '../../fixtures/pages';
import { runnerX } from '../../data/testData';

test.describe('Página de produto e regras de tamanho', () => {
  test('E2E-02: mostra o seletor de tamanhos e marca o esgotado como desabilitado', async ({
    productPage,
  }) => {
    await productPage.goto(runnerX.id);

    await expect(productPage.sizeSelector).toBeVisible();
    await expect(productPage.sizeOption(runnerX.availableSize)).toBeEnabled();

    const soldOut = productPage.sizeOption(runnerX.soldOutSize);
    await expect(soldOut).toBeDisabled();
    await expect(soldOut).toHaveAttribute('data-disabled', 'true');
    await expect(soldOut).toHaveAttribute('aria-disabled', 'true');
  });

  test('E2E-09: tentar adicionar sem tamanho mantém o botão bloqueado e mostra erro', async ({
    productPage,
  }) => {
    await productPage.goto(runnerX.id);

    // Sem tamanho selecionado, o botao esta bloqueado (aria-disabled).
    await expect(productPage.addToCart).toHaveAttribute('aria-disabled', 'true');

    await productPage.clickAddToCart();

    await expect(productPage.sizeRequiredError).toBeVisible();
    await expect(productPage.sizeRequiredError).toHaveText('Selecione um tamanho');
    await expect(productPage.addToCart).toHaveAttribute('aria-disabled', 'true');
    await expect(productPage.cartCount).toHaveText('0');
  });

  test('E2E-10: tamanho esgotado não é selecionável e quantidade acima do estoque mostra erro', async ({
    productPage,
  }) => {
    await productPage.goto(runnerX.id);

    // Parte 1: tamanho esgotado fica desabilitado, impedindo a selecao.
    await expect(productPage.sizeOption(runnerX.soldOutSize)).toBeDisabled();

    // Parte 2: tamanho com estoque limitado + quantidade acima do estoque -> stock-error.
    await productPage.selectSize(runnerX.limitedSize); // estoque 2
    await productPage.setQuantity(runnerX.limitedStock + 1); // 3

    await expect(productPage.stockError).toBeVisible();
    await expect(productPage.stockError).toHaveText('Estoque insuficiente para este tamanho');
    await expect(productPage.addToCart).toHaveAttribute('aria-disabled', 'true');

    // Voltando para uma quantidade valida, o botao volta a ficar disponivel.
    await productPage.setQuantity(runnerX.limitedStock);
    await expect(productPage.stockError).toHaveCount(0);
    await expect(productPage.addToCart).toHaveAttribute('aria-disabled', 'false');
  });
});
