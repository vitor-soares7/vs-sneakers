export interface SizeStock {
  size: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  sizes: SizeStock[];
  image: string;
}

export interface CartItem {
  productId: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  size: number;
  stock: number;
  quantity: number;
}

export interface CouponResult {
  valid: boolean;
  code?: string;
  discountPercent?: number;
  reason?: string;
}

export interface OrderResponse {
  orderId: string;
  status: string;
  total: number;
}

export interface ApiError {
  error: string;
  fields?: string[];
  productId?: string;
  size?: number;
  available?: number;
}
