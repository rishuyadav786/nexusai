import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AlertsApi } from '../../core/api/alerts-api.service';
import { MarketApi } from '../../core/api/market-api.service';
import { AlertApi, AlertConditionType, AlertStatus } from '../../core/models/api-models';
import { Badge, BadgeTone } from '../../shared/ui/badge/badge';
import { Button } from '../../shared/ui/button/button';
import { DemoBadge } from '../../shared/ui/demo-badge/demo-badge';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { Field } from '../../shared/ui/field/field';
import { GlassCard } from '../../shared/ui/glass-card/glass-card';
import { Icon } from '../../shared/ui/icon/icon';

const CONDITION_LABELS: Record<AlertConditionType, string> = {
  price_above: 'Price above',
  price_below: 'Price below',
  percent_move: 'Move of at least',
};

const STATUS_TONE: Record<AlertStatus, BadgeTone> = {
  active: 'good',
  triggered: 'warning',
  disabled: 'neutral',
};

@Component({
  selector: 'app-alerts',
  imports: [GlassCard, DemoBadge, Field, Button, Badge, EmptyState, Icon, DecimalPipe],
  templateUrl: './alerts.html',
  styleUrl: './alerts.scss',
})
export class Alerts {
  private readonly alertsApi = inject(AlertsApi);
  private readonly marketApi = inject(MarketApi);

  readonly stocks = toSignal(this.marketApi.getStocks().pipe(catchError(() => of([]))), { initialValue: [] });
  readonly alerts = signal<AlertApi[]>([]);
  readonly loading = signal(true);

  readonly symbol = signal('');
  readonly conditionType = signal<AlertConditionType>('price_above');
  readonly threshold = signal<number | null>(null);
  readonly creating = signal(false);
  readonly createError = signal<string | null>(null);

  readonly conditionLabels = CONDITION_LABELS;

  constructor() {
    this.refresh();
  }

  toNum(event: Event): number | null {
    const value = (event.target as HTMLInputElement).value.trim();
    return value === '' ? null : Number(value);
  }

  conditionLabel(type: AlertConditionType): string {
    return CONDITION_LABELS[type];
  }

  statusTone(status: AlertStatus): BadgeTone {
    return STATUS_TONE[status];
  }

  private refresh(): void {
    this.loading.set(true);
    this.alertsApi
      .list()
      .pipe(catchError(() => of([])))
      .subscribe((list) => {
        this.alerts.set(list);
        this.loading.set(false);
      });
  }

  create(): void {
    this.createError.set(null);
    const symbol = this.symbol().trim().toUpperCase();
    const threshold = this.threshold();
    if (!symbol || !threshold) {
      this.createError.set('Pick a symbol and enter a threshold.');
      return;
    }
    this.creating.set(true);
    this.alertsApi.create(symbol, this.conditionType(), threshold).subscribe({
      next: () => {
        this.creating.set(false);
        this.symbol.set('');
        this.threshold.set(null);
        this.refresh();
      },
      error: (err) => {
        this.creating.set(false);
        this.createError.set(err?.error?.error ?? 'Could not create this alert.');
      },
    });
  }

  toggleStatus(alert: AlertApi): void {
    const next: AlertStatus = alert.status === 'disabled' ? 'active' : 'disabled';
    this.alertsApi.updateStatus(alert.id, next).subscribe(() => this.refresh());
  }

  remove(id: string): void {
    this.alertsApi.remove(id).subscribe(() => this.refresh());
  }
}
