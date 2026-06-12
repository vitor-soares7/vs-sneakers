import { test, expect } from '@playwright/test';

test.describe('API · produtos', () => {
  test('API-01: GET /api/products retorna 200, array não vazio e grade de tamanhos', async ({
    request,
  }) => {
    const res = await request.get('/api/products');
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);

    for (const product of body) {
      expect(product).toHaveProperty('id');
      expect(Array.isArray(product.sizes)).toBe(true);
      expect(product.sizes.length).toBeGreaterThan(0);
      expect(product.sizes[0]).toHaveProperty('size');
      expect(product.sizes[0]).toHaveProperty('stock');
    }
  });

  test('API-02: GET /api/products/:id válido retorna 200 e inexistente retorna 404', async ({
    request,
  }) => {
    const ok = await request.get('/api/products/snk-001');
    expect(ok.status()).toBe(200);
    const product = await ok.json();
    expect(product.id).toBe('snk-001');

    const notFound = await request.get('/api/products/produto-inexistente');
    expect(notFound.status()).toBe(404);
    expect((await notFound.json()).error).toBe('NOT_FOUND');
  });
});
