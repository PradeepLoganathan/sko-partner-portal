import { Component, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DealService } from '../../../core/services/deal.service';
import { AuthService } from '../../../core/services/auth.service';
import { Deal, DealFilters, DealMetrics } from '../../../core/models/deal.model';
import { DealStage, DEAL_STAGE_LABELS } from '../../../core/models/enums';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { MetricCardComponent } from '../../../shared/components/metric-card/metric-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-deal-pipeline',
  standalone: true,
  imports: [FormsModule, RouterLink, StatusBadgeComponent, MetricCardComponent, LoadingSpinnerComponent],
  template: `
    <div class="page-content animate-fade-in">
      <div class="page-header">
        <h1>Pipeline</h1>
        <a routerLink="/deals/register" class="btn btn--primary">+ Register Deal</a>
      </div>

      <!-- Filters -->
      <div class="card filter-bar mb-4">
        <div class="filter-row">
          <div class="form-group">
            <label class="form-label">Partner Company</label>
            <input class="form-input" placeholder="Filter by partner..."
                   [(ngModel)]="filters.partnerId" (change)="loadDeals()">
          </div>
          <div class="form-group">
            <label class="form-label">Group</label>
            <select class="form-select" [(ngModel)]="filters.group" (change)="loadDeals()">
              <option value="">All Groups</option>
              <option value="Enterprise">Enterprise</option>
              <option value="Mid-Market">Mid-Market</option>
              <option value="SMB">SMB</option>
              <option value="Strategic">Strategic</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Stage</label>
            <select class="form-select" [(ngModel)]="filters.stage" (change)="loadDeals()">
              <option value="">All Stages</option>
              @for (stage of stageOptions; track stage.value) {
                <option [value]="stage.value">{{ stage.label }}</option>
              }
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Start Date</label>
            <input type="date" class="form-input" [(ngModel)]="filters.startDate" (change)="loadDeals()">
          </div>
          <div class="form-group">
            <label class="form-label">End Date</label>
            <input type="date" class="form-input" [(ngModel)]="filters.endDate" (change)="loadDeals()">
          </div>
          <div class="form-group filter-actions">
            <button class="btn btn--primary btn--sm" (click)="loadDeals()">Apply</button>
            <button class="btn btn--ghost btn--sm" (click)="clearFilters()">Clear all</button>
          </div>
        </div>
      </div>

      <!-- Metrics -->
      @if (metrics()) {
        <div class="metrics-row mb-4">
          <app-metric-card label="Number of Deals" [value]="metrics()!.totalDeals" color="blue" />
          <app-metric-card label="Average Deal Size" [value]="metrics()!.averageDealSize" color="green" [isCurrency]="true" />
          <app-metric-card label="Total Value" [value]="metrics()!.totalValue" color="amber" [isCurrency]="true" />
        </div>
      }

      <!-- Table -->
      @if (loading()) {
        <app-loading-spinner message="Loading deals..." />
      } @else if (deals().length === 0) {
        <div class="empty-state">
          <div class="empty-state__icon">&#128196;</div>
          <div class="empty-state__title">No deals found</div>
          <div class="empty-state__description">Register a new deal to get started or adjust your filters.</div>
        </div>
      } @else {
        <div class="card p-0">
          <table class="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Deal Name</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Stage</th>
                <th>Close Date</th>
                <th>Partner Contact</th>
                <th>Registration Type</th>
              </tr>
            </thead>
            <tbody>
              @for (deal of deals(); track deal.dealId) {
                <tr class="clickable" (click)="openDeal(deal.dealId)">
                  <td class="text-muted text-sm">{{ formatDate(deal.submissionDate) }}</td>
                  <td>
                    <a [routerLink]="['/deals', deal.dealId]" class="deal-name-link">{{ deal.dealName }}</a>
                  </td>
                  <td>{{ deal.customerName }}</td>
                  <td class="text-right">{{ formatCurrency(deal.estimatedValue) }}</td>
                  <td><app-status-badge [status]="deal.stage" /></td>
                  <td class="text-muted text-sm">{{ formatDate(deal.closeDate) }}</td>
                  <td>{{ deal.partnerContact }}</td>
                  <td class="text-sm">{{ deal.registrationType }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="table-footer text-sm text-muted mt-2">
          Showing {{ deals().length }} deals
        </div>
      }
    </div>
  `,
  styles: [`
    .filter-bar { padding: 16px 20px; }

    .filter-row {
      display: flex;
      gap: 12px;
      align-items: flex-end;
      flex-wrap: wrap;

      .form-group { flex: 1; min-width: 140px; }
    }

    .filter-actions {
      display: flex;
      gap: 8px;
      flex: 0 !important;
      min-width: auto !important;
      padding-bottom: 2px;
    }

    .metrics-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }

    .deal-name-link {
      font-weight: 500;
      &:hover { text-decoration: underline; }
    }

    .table-footer {
      padding: 8px 14px;
    }
  `]
})
export class DealPipelineComponent implements OnInit {
  deals = signal<Deal[]>([]);
  metrics = signal<DealMetrics | null>(null);
  loading = signal(true);

  filters: DealFilters & { [key: string]: any } = {};

  stageOptions = Object.entries(DEAL_STAGE_LABELS).map(([value, label]) => ({ value, label }));

  constructor(
    private dealService: DealService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Partner users automatically filter to their own deals
    if (this.auth.isPartnerUser() && this.auth.partnerId()) {
      this.filters.partnerId = this.auth.partnerId()!;
    }
    this.loadDeals();
  }

  loadDeals(): void {
    this.loading.set(true);
    const filters: DealFilters = {};
    if (this.filters.partnerId) filters.partnerId = this.filters.partnerId;
    if (this.filters.group) filters.group = this.filters.group;
    if (this.filters.stage) filters.stage = this.filters.stage as DealStage;
    if (this.filters.startDate) filters.startDate = this.filters.startDate;
    if (this.filters.endDate) filters.endDate = this.filters.endDate;

    this.dealService.list(filters).subscribe({
      next: (res) => {
        this.deals.set(res.deals);
        this.metrics.set(res.metrics);
        this.loading.set(false);
      },
      error: () => {
        this.deals.set([]);
        this.metrics.set(null);
        this.loading.set(false);
      }
    });
  }

  clearFilters(): void {
    const partnerId = this.auth.isPartnerUser() ? this.auth.partnerId() ?? '' : '';
    this.filters = { partnerId };
    this.loadDeals();
  }

  openDeal(dealId: string): void {
    this.router.navigate(['/deals', dealId]);
  }

  formatDate(date: string): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  formatCurrency(value: number): string {
    return '$' + value.toLocaleString('en-US');
  }
}
