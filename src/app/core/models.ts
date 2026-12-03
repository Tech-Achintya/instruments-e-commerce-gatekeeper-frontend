export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  type: string;
  price: number;
  compareAt?: number;
  stock: number;
  inStock: boolean;
  rating: number;
  reviews: number;
  image: string;
  description: string;
  specs: string[];
  featured: boolean;
  badge: string | null;
}

export interface Category {
  name: string;
  count: number;
}

export interface CartLine {
  id: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  quantity: number;
}

export interface QuoteLine {
  id: string;
  name: string;
  brand: string;
  image: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Quote {
  currency: string;
  lineItems: QuoteLine[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  freeShippingThreshold: number;
}

export interface Order {
  id: string;
  status: string;
  payment: {
    processor: string;
    brand: string;
    last4: string;
    authorization: string;
  };
  customer: { name: string; email: string };
  shipping: { line1: string; city: string; postcode: string; country: string };
  items: QuoteLine[];
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  currency: string;
  createdAt: string;
}

export interface LabResponse {
  ok: boolean;
  status: number;
  ms: number;
  headers: Record<string, string>;
  body: string;
  error?: string;
}
