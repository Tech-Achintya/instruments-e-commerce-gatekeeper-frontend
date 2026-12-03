import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { CartService } from '../../core/cart.service';
import { fallbackImage } from '../../core/fallback';
import { Order, Quote } from '../../core/models';

type FieldErrors = Record<string, string>;

@Component({
  selector: 'app-checkout',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  protected readonly cart = inject(CartService);

  protected readonly quote = signal<Quote | null>(null);
  protected readonly quoteError = signal('');
  protected readonly submitting = signal(false);
  protected readonly formError = signal('');
  protected readonly fieldErrors = signal<FieldErrors>({});

  protected readonly form = signal({
    customerName: '',
    email: '',
    cardNumber: '',
    expiry: '',
    cvc: '',
    line1: '',
    city: '',
    postcode: '',
    country: 'US',
  });

  ngOnInit(): void {
    if (this.cart.isEmpty()) {
      return;
    }
    void this.loadQuote();
  }

  protected update(field: keyof ReturnType<CheckoutPage['form']>, value: string): void {
    this.form.update((current) => ({ ...current, [field]: value }));
    if (this.fieldErrors()[field]) {
      this.fieldErrors.update((errors) => {
        const next = { ...errors };
        delete next[field];
        return next;
      });
    }
  }

  protected onInput(field: keyof ReturnType<CheckoutPage['form']>, event: Event): void {
    this.update(field, (event.target as HTMLInputElement).value);
  }

  private itemsPayload(): string {
    return JSON.stringify(
      this.cart.lines().map((line) => ({ id: line.id, quantity: line.quantity })),
    );
  }

  private async loadQuote(): Promise<void> {
    try {
      const quote = await this.api.postForm<Quote>('/cart/quote', {
        items: this.itemsPayload(),
      });
      this.quote.set(quote);
    } catch {
      this.quoteError.set('Could not price this cart through the gateway.');
    }
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.submitting() || this.cart.isEmpty()) {
      return;
    }

    this.submitting.set(true);
    this.formError.set('');
    this.fieldErrors.set({});

    const values = this.form();

    try {
      const response = await this.api.postForm<{ order: Order }>('/checkout', {
        items: this.itemsPayload(),
        customerName: values.customerName,
        email: values.email,
        cardNumber: values.cardNumber,
        expiry: values.expiry,
        cvc: values.cvc,
        line1: values.line1,
        city: values.city,
        postcode: values.postcode,
        country: values.country,
      });

      this.cart.clear();
      await this.router.navigate(['/order', response.order.id]);
    } catch (error) {
      this.handleError(error);
    } finally {
      this.submitting.set(false);
    }
  }

  private handleError(error: unknown): void {
    const status = (error as { status?: number })?.status;
    const payload = (error as { error?: unknown })?.error;
    const body = typeof payload === 'object' && payload !== null ? (payload as Record<string, unknown>) : null;

    if (status === 422 && body && typeof body['fields'] === 'object') {
      this.fieldErrors.set(body['fields'] as FieldErrors);
      this.formError.set('Check the highlighted fields.');
      return;
    }

    if (status === 402) {
      this.formError.set(
        String(body?.['message'] || 'The mock processor declined this card.'),
      );
      return;
    }

    if (status === 429) {
      this.formError.set('Rate limited by the gateway (429). Wait a moment and retry.');
      return;
    }

    if (status === 413) {
      this.formError.set('The gateway rejected the payload as too large (413).');
      return;
    }

    if (status === 0) {
      this.formError.set('The gateway could not be reached. Check the base URL and route.');
      return;
    }

    this.formError.set(
      String(body?.['message'] || `Checkout failed with status ${status ?? 'unknown'}.`),
    );
  }

  protected onImageError(event: Event, name: string): void {
    (event.target as HTMLImageElement).src = fallbackImage(name);
  }
}
