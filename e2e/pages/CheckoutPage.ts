import type { Page, Locator } from '@playwright/test';

export interface CustomerData {
  name?: string;
  email?: string;
  cep?: string;
}

export class CheckoutPage {
  readonly page: Page;
  readonly name: Locator;
  readonly email: Locator;
  readonly cep: Locator;
  readonly submit: Locator;
  readonly errorName: Locator;
  readonly errorEmail: Locator;
  readonly errorCep: Locator;
  readonly total: Locator;

  constructor(page: Page) {
    this.page = page;
    this.name = page.getByTestId('checkout-name');
    this.email = page.getByTestId('checkout-email');
    this.cep = page.getByTestId('checkout-cep');
    this.submit = page.getByTestId('checkout-submit');
    this.errorName = page.getByTestId('field-error-name');
    this.errorEmail = page.getByTestId('field-error-email');
    this.errorCep = page.getByTestId('field-error-cep');
    this.total = page.getByTestId('checkout-total');
  }

  async goto() {
    await this.page.goto('/checkout');
  }

  async fillForm(data: CustomerData) {
    if (data.name !== undefined) await this.name.fill(data.name);
    if (data.email !== undefined) await this.email.fill(data.email);
    if (data.cep !== undefined) await this.cep.fill(data.cep);
  }

  async submitForm() {
    await this.submit.click();
  }
}
