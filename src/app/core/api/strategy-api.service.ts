import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { StrategyBacktestResult } from '../models/api-models';

@Injectable({ providedIn: 'root' })
export class StrategyApi {
  private readonly http = inject(HttpClient);

  backtest(symbol: string, fastPeriod: number, slowPeriod: number, initialCapital: number) {
    return this.http.post<StrategyBacktestResult>(`${API_BASE_URL}/strategy/backtest`, {
      symbol,
      fastPeriod,
      slowPeriod,
      initialCapital,
    });
  }
}
