import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { OptionsChain } from '../models/api-models';

@Injectable({ providedIn: 'root' })
export class OptionsApi {
  private readonly http = inject(HttpClient);

  chain(symbol: string) {
    return this.http.get<OptionsChain>(`${API_BASE_URL}/options/${encodeURIComponent(symbol)}/chain`);
  }
}
