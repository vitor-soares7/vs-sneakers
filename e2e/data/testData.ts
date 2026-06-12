/**
 * Massa de dados de teste alinhada ao seed do backend (server/seed/products.json).
 */

export const SEED_PRODUCT_COUNT = 8;

// snk-001 Tenis Runner X: 38:3, 39:0, 40:5, 41:2, 42:0
export const runnerX = {
  id: 'snk-001',
  name: 'Tênis Runner X',
  brand: 'Nike',
  price: 399.9,
  availableSize: 40, // estoque 5
  availableStock: 5,
  soldOutSize: 39, // estoque 0 (esgotado)
  limitedSize: 41, // estoque 2 (para testar excesso)
  limitedStock: 2,
};

export const validCustomer = {
  name: 'Victor Silva',
  email: 'victor@example.com',
  cep: '01001000',
};

export const invalidCustomer = {
  name: '',
  email: 'nao-eh-email',
  cep: '12',
};

export const coupons = {
  valid: 'PRIMEIRA10',
  expired: 'EXPIRADO',
  invalid: 'NAOEXISTE',
};
