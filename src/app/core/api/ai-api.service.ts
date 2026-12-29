import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { ChatMessage, ChatResult, StockAnalysisReport } from '../models/api-models';

@Injectable({ providedIn: 'root' })
export class AiApi {
  private readonly http = inject(HttpClient);

  chat(messages: ChatMessage[]) {
    return this.http.post<ChatResult>(`${API_BASE_URL}/ai/chat`, { messages });
  }

  stockAnalysis(symbol: string) {
    return this.http.get<StockAnalysisReport>(`${API_BASE_URL}/ai/stock-analysis/${encodeURIComponent(symbol)}`);
  }

  marketSummary() {
    return this.http.get<{ summary: string; liveMarketData: boolean }>(`${API_BASE_URL}/ai/market-summary`);
  }
}
