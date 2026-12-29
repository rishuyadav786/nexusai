import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { ScreenerFilters, SavedScreener } from '../models/api-models';
import { StockRecord } from '../models/api-models';

@Injectable({ providedIn: 'root' })
export class ScreenerApi {
  private readonly http = inject(HttpClient);

  run(filters: ScreenerFilters) {
    return this.http.post<{ count: number; results: StockRecord[]; liveMarketData: boolean }>(
      `${API_BASE_URL}/screener/run`,
      filters,
    );
  }

  list() {
    return this.http.get<SavedScreener[]>(`${API_BASE_URL}/screener`);
  }

  save(name: string, filters: ScreenerFilters) {
    return this.http.post<SavedScreener>(`${API_BASE_URL}/screener`, { name, filters });
  }

  remove(id: string) {
    return this.http.delete<void>(`${API_BASE_URL}/screener/${id}`);
  }

  sectors() {
    return this.http.get<{ sectors: string[] }>(`${API_BASE_URL}/screener/meta/sectors`);
  }
}
