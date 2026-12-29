import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { AlertApi as AlertApiModel, AlertConditionType, AlertStatus } from '../models/api-models';

@Injectable({ providedIn: 'root' })
export class AlertsApi {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<AlertApiModel[]>(`${API_BASE_URL}/alerts`);
  }

  create(symbol: string, conditionType: AlertConditionType, threshold: number) {
    return this.http.post<AlertApiModel>(`${API_BASE_URL}/alerts`, { symbol, conditionType, threshold });
  }

  updateStatus(id: string, status: AlertStatus) {
    return this.http.patch<AlertApiModel>(`${API_BASE_URL}/alerts/${id}`, { status });
  }

  remove(id: string) {
    return this.http.delete<void>(`${API_BASE_URL}/alerts/${id}`);
  }
}
