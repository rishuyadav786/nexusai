import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { Candle, StockRecord } from '../models/api-models';
import { MarketIndex, MarketStatus, NewsItem, QuickQuote, StockSearchResult } from '../models/models';

@Injectable({ providedIn: 'root' })
export class MarketApi {
  private readonly http = inject(HttpClient);

  getStatus() {
    return this.http.get<MarketStatus>(`${API_BASE_URL}/market/status`);
  }

  getIndices() {
    return this.http.get<{ indices: MarketIndex[]; live: boolean }>(`${API_BASE_URL}/market/indices`);
  }

  getSectors() {
    return this.http.get<string[]>(`${API_BASE_URL}/market/sectors`);
  }

  getStocks() {
    return this.http.get<StockRecord[]>(`${API_BASE_URL}/market/stocks`);
  }

  getStock(symbol: string) {
    return this.http.get<StockRecord>(`${API_BASE_URL}/market/stocks/${encodeURIComponent(symbol)}`);
  }

  getCandles(symbol: string) {
    return this.http.get<Candle[]>(`${API_BASE_URL}/market/stocks/${encodeURIComponent(symbol)}/candles`);
  }

  getNews(symbol?: string) {
    const url = symbol
      ? `${API_BASE_URL}/market/news?symbol=${encodeURIComponent(symbol)}`
      : `${API_BASE_URL}/market/news`;
    return this.http.get<NewsItem[]>(url);
  }

  search(query: string) {
    return this.http.get<{ results: StockSearchResult[] }>(`${API_BASE_URL}/market/search?q=${encodeURIComponent(query)}`);
  }

  quote(query: string) {
    return this.http.get<QuickQuote>(`${API_BASE_URL}/market/quote?q=${encodeURIComponent(query)}`);
  }
}
