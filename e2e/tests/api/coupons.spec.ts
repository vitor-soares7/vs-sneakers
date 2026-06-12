import { test, expect } from '@playwright/test';

test.describe('API · cupons', () => {
  test('API-03: POST /api/coupons/validate valida PRIMEIRA10 e EXPIRADO', async ({ request }) => {
    const valid = await request.post('/api/coupons/validate', { data: { code: 'PRIMEIRA10' } });
    expect(valid.status()).toBe(200);
    const validBody = await valid.json();
    expect(validBody.valid).toBe(true);
    expect(validBody.code).toBe('PRIMEIRA10');
    expect(validBody.discountPercent).toBe(10);

    const expired = await request.post('/api/coupons/validate', { data: { code: 'EXPIRADO' } });
    expect(expired.status()).toBe(200);
    const expiredBody = await expired.json();
    expect(expiredBody.valid).toBe(false);
    expect(expiredBody.reason).toBe('EXPIRED');

    const invalid = await request.post('/api/coupons/validate', { data: { code: 'QUALQUER' } });
    const invalidBody = await invalid.json();
    expect(invalidBody.valid).toBe(false);
    expect(invalidBody.reason).toBe('INVALID');
  });
});
