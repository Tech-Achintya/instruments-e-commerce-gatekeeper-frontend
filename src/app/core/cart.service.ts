import { Injectable, computed, signal } from '@angular/core';
import { CartLine, Product } from './models';

const STORAGE_KEY = 'octave.cart.v1';
const MAX_QUANTITY = 20;

function loadLines(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((line) => line?.id && line.quantity > 0) : [];
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly _lines = signal<CartLine[]>(loadLines());

  readonly lines = this._lines.asReadonly();
  readonly isOpen = signal(false);

  readonly count = computed(() =>
    this._lines().reduce((sum, line) => sum + line.quantity, 0),
  );

  readonly subtotal = computed(() =>
    Math.round(
      this._lines().reduce((sum, line) => sum + line.price * line.quantity, 0) * 100,
    ) / 100,
  );

  readonly isEmpty = computed(() => this._lines().length === 0);

  add(product: Product, quantity = 1): void {
    const safeQuantity = Math.min(Math.max(Math.floor(quantity) || 1, 1), MAX_QUANTITY);
    const existing = this._lines().find((line) => line.id === product.id);
    const next = existing
      ? this._lines().map((line) =>
          line.id === product.id
            ? { ...line, quantity: Math.min(line.quantity + safeQuantity, MAX_QUANTITY) }
            : line,
        )
      : [
          ...this._lines(),
          {
            id: product.id,
            name: product.name,
            brand: product.brand,
            price: product.price,
            image: product.image,
            quantity: safeQuantity,
          },
        ];

    this.commit(next);
    this.isOpen.set(true);
  }

  setQuantity(id: string, quantity: number): void {
    const safe = Math.min(Math.max(Math.floor(quantity) || 0, 0), MAX_QUANTITY);
    if (safe === 0) {
      this.remove(id);
      return;
    }
    this.commit(
      this._lines().map((line) => (line.id === id ? { ...line, quantity: safe } : line)),
    );
  }

  remove(id: string): void {
    this.commit(this._lines().filter((line) => line.id !== id));
  }

  clear(): void {
    this.commit([]);
  }

  private commit(lines: CartLine[]): void {
    this._lines.set(lines);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* ignore quota/private-mode errors */
    }
  }
}
