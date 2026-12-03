import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { CartService } from '../../core/cart.service';
import { fallbackImage } from '../../core/fallback';
import { Category, Product } from '../../core/models';
import { ProductCard } from '../../components/product-card/product-card';

@Component({
  selector: 'app-home',
  imports: [RouterLink, ProductCard],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage implements OnInit {
  private readonly api = inject(ApiService);
  protected readonly cart = inject(CartService);

  protected readonly products = signal<Product[]>([]);
  protected readonly categories = signal<Category[]>([]);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  protected readonly query = signal('');
  protected readonly activeCategory = signal('All');
  protected readonly sort = signal('newest');

  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    void this.loadCategories();
    void this.loadProducts();
  }

  protected async loadProducts(): Promise<void> {
    this.loading.set(true);
    this.error.set('');

    try {
      const response = await this.api.get<{ items: Product[]; total: number }>('/products', {
        q: this.query(),
        category: this.activeCategory() === 'All' ? '' : this.activeCategory(),
        sort: this.sort(),
      });
      this.products.set(response.items);
      this.total.set(response.total);
    } catch (error) {
      this.error.set(this.describeError(error));
    } finally {
      this.loading.set(false);
    }
  }

  protected async loadCategories(): Promise<void> {
    try {
      const response = await this.api.get<{ items: Category[] }>('/categories');
      this.categories.set(response.items);
    } catch {
      /* the catalog still works without the filter counts */
    }
  }

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
    this.searchTimer = setTimeout(() => void this.loadProducts(), 250);
  }

  protected setCategory(category: string): void {
    if (this.activeCategory() === category) {
      return;
    }
    this.activeCategory.set(category);
    void this.loadProducts();
  }

  protected onSort(event: Event): void {
    this.sort.set((event.target as HTMLSelectElement).value);
    void this.loadProducts();
  }

  protected clearFilters(): void {
    this.query.set('');
    this.activeCategory.set('All');
    this.sort.set('newest');
    void this.loadProducts();
  }

  protected onImageError(event: Event, label: string): void {
    (event.target as HTMLImageElement).src = fallbackImage(label);
  }

  private describeError(error: unknown): string {
    if (typeof error === 'object' && error !== null) {
      const status = (error as { status?: number }).status;
      if (status === 0) {
        return 'The gateway could not be reached. Check the URL and the route configuration.';
      }
      if (status) {
        return `The gateway returned ${status}. Check that the route is active and the target is running.`;
      }
    }
    return 'Could not load the catalog.';
  }
}
