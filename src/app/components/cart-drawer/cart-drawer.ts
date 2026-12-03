import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/cart.service';
import { fallbackImage } from '../../core/fallback';

@Component({
  selector: 'app-cart-drawer',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart-drawer.html',
  styleUrl: './cart-drawer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartDrawer {
  protected readonly cart = inject(CartService);

  constructor() {
    effect(() => {
      const open = this.cart.isOpen();
      if (typeof document !== 'undefined') {
        document.body.classList.toggle('no-scroll', open);
      }
    });
  }

  protected close(): void {
    this.cart.isOpen.set(false);
  }

  protected onImageError(event: Event, name: string): void {
    (event.target as HTMLImageElement).src = fallbackImage(name);
  }
}
