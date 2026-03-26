import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-metric-card',
  standalone: true,
  template: `
    <div class="metric-card" [class]="'metric-card--' + color">
      <div class="metric-card__label">{{ label }}</div>
      <div class="metric-card__value">{{ formattedValue }}</div>
    </div>
  `,
  styles: [`
    .metric-card {
      padding: 16px 20px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);
      background: var(--bg-card);

      &--blue {
        border-left: 3px solid var(--color-blue);
        .metric-card__label { color: var(--color-blue); }
      }
      &--green {
        border-left: 3px solid var(--color-green);
        .metric-card__label { color: var(--color-green); }
      }
      &--amber {
        border-left: 3px solid var(--color-amber);
        .metric-card__label { color: var(--color-amber); }
      }
      &--purple {
        border-left: 3px solid var(--color-purple);
        .metric-card__label { color: var(--color-purple); }
      }
    }

    .metric-card__label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 6px;
    }

    .metric-card__value {
      font-size: 22px;
      font-weight: 700;
      color: var(--text-primary);
    }
  `]
})
export class MetricCardComponent {
  @Input() label = '';
  @Input() value: number | string = 0;
  @Input() color: 'blue' | 'green' | 'amber' | 'purple' = 'blue';
  @Input() prefix = '';
  @Input() isCurrency = false;

  get formattedValue(): string {
    if (typeof this.value === 'string') return this.prefix + this.value;
    if (this.isCurrency) {
      return this.prefix + '$' + this.value.toLocaleString('en-US');
    }
    return this.prefix + this.value.toLocaleString('en-US');
  }
}
