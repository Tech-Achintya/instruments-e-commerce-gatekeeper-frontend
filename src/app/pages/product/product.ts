import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  input,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { CartService } from '../../core/cart.service';
import { fallbackImage } from '../../core/fallback';
import { Product } from '../../core/models';

@Component({
  selector: 'app-product',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product.html',
  styleUrl: './product.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductPage implements OnInit {
  readonly id = input.required<string>();

  private readonly api = inject(ApiService);
  protected readonly cart = inject(CartService);

  protected readonly product = signal<Product | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly quantity = signal(1);
  protected readonly added = signal(false);

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');

    try {
      const product = await this.api.get<Product>(`/products/${encodeURIComponent(this.id())}`);
      this.product.set(product);
    } catch (error) {
      const status = (error as { status?: number })?.status;
      this.error.set(
        status === 404
          ? 'That instrument is not in the catalog.'
          : 'Could not load this instrument. Check the gateway route.',
      );
    } finally {
      this.loading.set(false);
    }
  }

  protected changeQuantity(delta: number): void {
    const next = Math.min(Math.max(this.quantity() + delta, 1), 20);
    this.quantity.set(next);
  }

  protected addToCart(): void {
    const product = this.product();
    if (!product) return;
    this.cart.add(product, this.quantity());
    this.added.set(true);
    setTimeout(() => this.added.set(false), 1800);
  }

  protected onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = fallbackImage(this.product()?.name || 'Instrument');
  }
}
