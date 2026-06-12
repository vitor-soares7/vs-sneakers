import type { Product, CouponResult, OrderResponse, ApiError } from './types';

// Em dev o Vite faz proxy de /api -> http://localhost:3001.
const BASE = '/api';

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${BASE}/products`);
  if (!res.ok) throw new Error('Falha ao carregar produtos');
  return res.json();
}

export async function getProduct(id: string): Promise<Product> {
  const res = await fetch(`${BASE}/products/${id}`);
  if (!res.ok) throw new Error('Produto não encontrado');
  return res.json();
}

export async function validateCoupon(code: string): Promise<CouponResult> {
  const res = await fetch(`${BASE}/coupons/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  return res.json();
}

export interface CreateOrderPayload {
  items: { productId: string; size: number; quantity: number }[];
  customer: { name: string; email: string; cep: string };
  coupon?: string;
}

export interface CreateOrderResult {
  ok: boolean;
  status: number;
  data: OrderResponse | ApiError;
}

export async function createOrder(payload: CreateOrderPayload): Promise<CreateOrderResult> {
  const res = await fetch(`${BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}
