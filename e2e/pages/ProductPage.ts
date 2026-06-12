import type { Page, Locator } from '@playwright/test';

export class ProductPage {
  readonly page: Page;
  readonly detail: Locator;
  readonly sizeSelector: Locator;
  readonly addToCart: Locator;
  readonly quantityInput: Locator;
  readonly sizeRequiredError: Locator;
  readonly stockError: Locator;
  readonly addedMessage: Locator;
  readonly cartCount: Locator;
  readonly cartIcon: Locator;

  constructor(page: Page) {
    this.page = page;
    this.detail = page.getByTestId('product-detail');
    this.sizeSelector = page.getByTestId('size-selector');
    this.addToCart = page.getByTestId('add-to-cart-button');
    this.quantityInput = page.getByTestId('quantity-input');
    this.sizeRequiredError = page.getByTestId('size-required-error');
    this.stockError = page.getByTestId('stock-error');
    this.addedMessage = page.getByTestId('added-message');
    this.cartCount = page.getByTestId('cart-count');
    this.cartIcon = page.getByTestId('cart-icon');
  }

  async goto(productId: string) {
    await this.page.goto(`/produto/${productId}`);
    await this.detail.waitFor();
  }

  sizeOption(size: number): Locator {
    return this.page.getByTestId(`size-option-${size}`);
  }

  async selectSize(size: number) {
    await this.sizeOption(size).click();
  }

  async setQuantity(qty: number) {
    await this.quantityInput.fill(String(qty));
  }

  /**
   * Clica no botao mesmo quando bloqueado (aria-disabled). Usa force para pular
   * o actionability check do Playwright e simular o clique real do usuario, que
   * dispara o handler e mostra a mensagem "Selecione um tamanho".
   */
  async clickAddToCart() {
    await this.addToCart.click({ force: true });
  }

  /** Fluxo feliz de adicao: seleciona tamanho disponivel, ajusta qtd e confirma. */
  async addAvailableToCart(size: number, qty = 1) {
    await this.selectSize(size);
    if (qty !== 1) await this.setQuantity(qty);
    await this.addToCart.click();
    await this.addedMessage.waitFor();
  }

  /** Navega ao carrinho pelo icone (client-side, preserva o estado). */
  async openCart() {
    await this.cartIcon.click();
    await this.page.waitForURL('**/carrinho');
  }
}
