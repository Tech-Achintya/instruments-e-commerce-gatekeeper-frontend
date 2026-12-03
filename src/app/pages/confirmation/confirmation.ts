import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  input,
  signal,
} from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Order } from '../../core/models';

@Component({
  selector: 'app-confirmation',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './confirmation.html',
  styleUrl: './confirmation.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmationPage implements OnInit {
  readonly id = input.required<string>();

  private readonly api = inject(ApiService);

  protected readonly order = signal<Order | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');

    try {
      const response = await this.api.get<{ order: Order }>(
        `/orders/${encodeURIComponent(this.id())}`,
      );
      this.order.set(response.order);
    } catch (error) {
      const status = (error as { status?: number })?.status;
      this.error.set(
        status === 404
          ? 'This in-memory order is gone. The backend keeps orders only until it restarts.'
          : 'Could not load this order through the gateway.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
