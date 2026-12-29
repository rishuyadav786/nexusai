import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { WatchlistApi as WatchlistApiModel } from '../models/api-models';

@Injectable({ providedIn: 'root' })
export class WatchlistApi {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<WatchlistApiModel[]>(`${API_BASE_URL}/watchlists`);
  }

  create(name: string) {
    return this.http.post<WatchlistApiModel>(`${API_BASE_URL}/watchlists`, { name });
  }

  remove(id: string) {
    return this.http.delete<void>(`${API_BASE_URL}/watchlists/${id}`);
  }

  addItem(id: string, symbol: string) {
    return this.http.post<WatchlistApiModel>(`${API_BASE_URL}/watchlists/${id}/items`, { symbol });
  }

  removeItem(id: string, itemId: string) {
    return this.http.delete<WatchlistApiModel>(`${API_BASE_URL}/watchlists/${id}/items/${itemId}`);
  }
}
