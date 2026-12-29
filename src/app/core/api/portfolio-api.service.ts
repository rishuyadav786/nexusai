import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { PortfolioHoldingApi } from '../models/api-models';

@Injectable({ providedIn: 'root' })
export class PortfolioApi {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<PortfolioHoldingApi[]>(`${API_BASE_URL}/portfolio`);
  }

  add(symbol: string, quantity: number, avgPrice: number) {
    return this.http.post<PortfolioHoldingApi>(`${API_BASE_URL}/portfolio`, { symbol, quantity, avgPrice });
  }

  update(id: string, changes: Partial<{ quantity: number; avgPrice: number }>) {
    return this.http.patch<PortfolioHoldingApi>(`${API_BASE_URL}/portfolio/${id}`, changes);
  }

  remove(id: string) {
    return this.http.delete<void>(`${API_BASE_URL}/portfolio/${id}`);
  }
}
