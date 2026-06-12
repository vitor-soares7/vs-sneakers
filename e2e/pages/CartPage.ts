import type { Page, Locator } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly items: Locator;
  readonly subtotal: Locator;
  readonly discount: Locator;
  readonly total: Locator;
  readonly couponInput: Locator;
  readonly couponApply: Locator;
  readonly couponMessage: Locator;
  readonly checkoutButton: Locator;
  readonly cartCount: Locator;
  readonly empty: Locator;

  constructor(page: Page) {
    this.page = page;
    this.items = page.getByTestId('cart-item');
    this.subtotal = page.getByTestId('cart-subtotal');
    this.discount = page.getByTestId('cart-discount');
    this.total = page.getByTestId('cart-total');
    this.couponInput = page.getByTestId('coupon-input');
    this.couponApply = page.getByTestId('coupon-apply');
    this.couponMessage = page.getByTestId('coupon-message');
    this.checkoutButton = page.getByTestId('checkout-button');
    this.cartCount = page.getByTestId('cart-count');
    this.empty = page.getByTestId('cart-empty');
  }

  async goto() {
    await this.page.goto('/carrinho');
  }

  itemAt(index: number): Locator {
    return this.items.nth(index);
  }

  async applyCoupon(code: string) {
    await this.couponInput.fill(code);
    await this.couponApply.click();
  }

  async setItemQuantity(index: number, qty: number) {
    await this.itemAt(index).getByTestId('cart-item-quantity').fill(String(qty));
  }

  async removeItem(index: number) {
    await this.itemAt(index).getByTestId('cart-item-remove').click();
  }

  async goToCheckout() {
    await this.checkoutButton.click();
    await this.page.waitForURL('**/checkout');
  }
}
