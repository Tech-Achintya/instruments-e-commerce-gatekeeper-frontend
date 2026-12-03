import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { LabResponse } from './models';

const GATEWAY_KEY = 'octave.gateway';
const TENANT_KEY = 'octave.tenant';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  readonly gatewayBase = signal(this.readStored(GATEWAY_KEY, environment.gatewayBaseUrl));
  readonly tenantSlug = signal(this.readStored(TENANT_KEY, environment.tenantSlug));

  /** Builds https://gateway/<tenant>/api/<path>. Every call goes through the gateway. */
  apiUrl(
    path: string,
    params?: Record<string, string | number | boolean | undefined | null>,
  ): string {
    const base = this.gatewayBase().trim().replace(/\/+$/, '');
    const tenant = this.tenantSlug().trim().replace(/^\/+|\/+$/g, '');
    const suffix = path.startsWith('/') ? path : `/${path}`;
    let url = `${base}/${tenant}/api${suffix}`;

    if (params) {
      const entries = Object.entries(params)
        .filter(([, value]) => value !== undefined && value !== null && value !== '')
        .map(([key, value]) => [key, String(value)]);
      const query = new HttpParams({ fromObject: Object.fromEntries(entries) }).toString();
      if (query) {
        url += `?${query}`;
      }
    }

    return url;
  }

  get<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined | null>,
  ): Promise<T> {
    return firstValueFrom(this.http.get<T>(this.apiUrl(path, params)));
  }

  /** Form-encoded POST keeps the request CORS-"simple" (no OPTIONS preflight). */
  postForm<T>(path: string, form: Record<string, string>): Promise<T> {
    const body = new HttpParams({ fromObject: form }).toString();
    return firstValueFrom(
      this.http.post<T>(this.apiUrl(path), body, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      }),
    );
  }

  /** Used by the Gateway Lab so we can inspect status and response headers. */
  async raw(path: string, init: RequestInit = {}): Promise<LabResponse> {
    const started = performance.now();
    try {
      const response = await fetch(this.apiUrl(path), init);
      const body = await response.text();
      const headers: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        headers[key] = value;
      });
      return {
        ok: response.ok,
        status: response.status,
        ms: Math.round(performance.now() - started),
        headers,
        body,
      };
    } catch (error) {
      return {
        ok: false,
        status: 0,
        ms: Math.round(performance.now() - started),
        headers: {},
        body: '',
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  saveConfig(gatewayBase: string, tenantSlug: string): void {
    const base = gatewayBase.trim().replace(/\/+$/, '');
    const tenant = tenantSlug.trim().replace(/^\/+|\/+$/g, '');
    this.gatewayBase.set(base);
    this.tenantSlug.set(tenant);
    try {
      localStorage.setItem(GATEWAY_KEY, base);
      localStorage.setItem(TENANT_KEY, tenant);
    } catch {
      /* storage can be unavailable in private mode */
    }
  }

  private readStored(key: string, fallback: string): string {
    try {
      return localStorage.getItem(key) || fallback;
    } catch {
      return fallback;
    }
  }
}
