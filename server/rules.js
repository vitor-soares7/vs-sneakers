'use strict';

/**
 * Regras de negocio do e-commerce de tenis.
 *
 * Concentra a validacao de cupom, de cliente e de pedido. As funcoes sao puras
 * (recebem o catalogo como parametro) para facilitar o teste indireto pela API.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Cupons aceitos pela loja (sem banco de dados, tabela fixa em memoria).
const COUPONS = {
  PRIMEIRA10: { valid: true, discountPercent: 10 },
  EXPIRADO: { valid: false, reason: 'EXPIRED' },
};

function onlyDigits(value) {
  return String(value == null ? '' : value).replace(/\D/g, '');
}

/**
 * Valida um cupom pelo codigo.
 * @returns objeto pronto para a resposta de /api/coupons/validate
 */
function validateCoupon(code) {
  const normalized = String(code == null ? '' : code).trim().toUpperCase();
  const found = COUPONS[normalized];
  if (!found) return { valid: false, reason: 'INVALID' };
  if (!found.valid) return { valid: false, reason: found.reason };
  return { valid: true, code: normalized, discountPercent: found.discountPercent };
}

/**
 * Valida os dados do cliente. Retorna a lista de campos invalidos (vazia = ok).
 */
function validateCustomer(customer) {
  const fields = [];
  const c = customer || {};
  if (!c.name || String(c.name).trim() === '') fields.push('name');
  if (!c.email || !EMAIL_RE.test(String(c.email))) fields.push('email');
  if (onlyDigits(c.cep).length !== 8) fields.push('cep');
  return fields;
}

function findProduct(products, id) {
  return products.find((p) => p.id === id);
}

function quantityOf(item) {
  return item.quantity == null ? 1 : Number(item.quantity);
}

/**
 * Valida um pedido inteiro, na ordem exigida pelo spec.
 * @returns null se valido, ou { status, body } com o erro.
 */
function validateOrder(order, products) {
  const o = order || {};
  const items = o.items;

  // 1. Cliente
  const invalidFields = validateCustomer(o.customer);
  if (invalidFields.length > 0) {
    return { status: 400, body: { error: 'INVALID_CUSTOMER', fields: invalidFields } };
  }

  // 2. Itens vazios ou produto inexistente
  if (!Array.isArray(items) || items.length === 0) {
    return { status: 400, body: { error: 'INVALID_ITEMS' } };
  }
  for (const item of items) {
    if (!findProduct(products, item.productId)) {
      return { status: 400, body: { error: 'INVALID_ITEMS' } };
    }
  }

  // 3/4/5. Regras do tenis (tamanho obrigatorio, tamanho valido, estoque)
  for (const item of items) {
    const product = findProduct(products, item.productId);

    // 3. Tamanho obrigatorio
    if (item.size === undefined || item.size === null || item.size === '') {
      return { status: 400, body: { error: 'SIZE_REQUIRED', productId: item.productId } };
    }

    // 4. Tamanho existente na grade
    const sizeEntry = product.sizes.find((s) => s.size === Number(item.size));
    if (!sizeEntry) {
      return {
        status: 422,
        body: { error: 'INVALID_SIZE', productId: item.productId, size: item.size },
      };
    }

    // 5. Estoque por tamanho (estoque 0 = esgotado)
    if (quantityOf(item) > sizeEntry.stock) {
      return {
        status: 422,
        body: {
          error: 'INSUFFICIENT_STOCK',
          productId: item.productId,
          size: item.size,
          available: sizeEntry.stock,
        },
      };
    }
  }

  return null;
}

/**
 * Calcula o total do pedido: soma dos itens menos o desconto do cupom (se valido).
 * Arredonda para 2 casas decimais.
 */
function calculateTotal(items, products, couponCode) {
  let subtotal = 0;
  for (const item of items) {
    const product = findProduct(products, item.productId);
    subtotal += product.price * quantityOf(item);
  }

  let discountPercent = 0;
  if (couponCode) {
    const coupon = validateCoupon(couponCode);
    if (coupon.valid) discountPercent = coupon.discountPercent;
  }

  const total = subtotal * (1 - discountPercent / 100);
  return Math.round(total * 100) / 100;
}

module.exports = {
  validateCoupon,
  validateCustomer,
  validateOrder,
  calculateTotal,
};
