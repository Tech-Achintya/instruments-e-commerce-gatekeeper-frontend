import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/cart.service';
import { fallbackImage } from '../../core/fallback';
import { Product } from '../../core/models';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly index = input(0);

  protected readonly cart = inject(CartService);

  protected onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = fallbackImage(this.product().name);
  }
}
