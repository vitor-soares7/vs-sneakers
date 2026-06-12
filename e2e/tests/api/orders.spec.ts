import { test, expect } from '@playwright/test';

const validCustomer = { name: 'Victor', email: 'v@b.com', cep: '01001000' };

test.describe('API · pedidos', () => {
  test('API-04: POST /api/orders válido retorna 201 com orderId e total com desconto', async ({
    request,
  }) => {
    const res = await request.post('/api/orders', {
      data: {
        items: [{ productId: 'snk-001', size: 40, quantity: 1 }],
        customer: validCustomer,
        coupon: 'PRIMEIRA10',
      },
    });
    expect(res.status()).toBe(201);

    const body = await res.json();
    expect(body.orderId).toMatch(/^ORD-\d{4}$/);
    expect(body.status).toBe('confirmed');
    // 399,90 com 10% de desconto = 359,91
    expect(body.total).toBeCloseTo(359.91, 2);
  });

  test('API-05: POST /api/orders com cliente inválido retorna 400 INVALID_CUSTOMER', async ({
    request,
  }) => {
    const res = await request.post('/api/orders', {
      data: {
        items: [{ productId: 'snk-001', size: 40, quantity: 1 }],
        customer: { name: '', email: 'invalido', cep: '12' },
      },
    });
    expect(res.status()).toBe(400);

    const body = await res.json();
    expect(body.error).toBe('INVALID_CUSTOMER');
    expect(body.fields).toEqual(expect.arrayContaining(['name', 'email', 'cep']));
  });

  test('API-06: POST /api/orders sem size retorna 400 SIZE_REQUIRED', async ({ request }) => {
    const res = await request.post('/api/orders', {
      data: {
        items: [{ productId: 'snk-001', quantity: 1 }],
        customer: validCustomer,
      },
    });
    expect(res.status()).toBe(400);

    const body = await res.json();
    expect(body.error).toBe('SIZE_REQUIRED');
    expect(body.productId).toBe('snk-001');
  });

  test('API-07: size inexistente retorna 422 INVALID_SIZE e estoque insuficiente retorna 422 INSUFFICIENT_STOCK', async ({
    request,
  }) => {
    // Tamanho que nao existe na grade.
    const invalidSize = await request.post('/api/orders', {
      data: {
        items: [{ productId: 'snk-001', size: 99, quantity: 1 }],
        customer: validCustomer,
      },
    });
    expect(invalidSize.status()).toBe(422);
    const invalidSizeBody = await invalidSize.json();
    expect(invalidSizeBody.error).toBe('INVALID_SIZE');
    expect(invalidSizeBody.size).toBe(99);

    // Tamanho esgotado (snk-001 size 39 tem stock 0).
    const noStock = await request.post('/api/orders', {
      data: {
        items: [{ productId: 'snk-001', size: 39, quantity: 1 }],
        customer: validCustomer,
      },
    });
    expect(noStock.status()).toBe(422);
    const noStockBody = await noStock.json();
    expect(noStockBody.error).toBe('INSUFFICIENT_STOCK');
    expect(noStockBody.available).toBe(0);
  });
});
