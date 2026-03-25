import { Component, OnInit, signal } from '@angular/core';
import { DashboardService } from '../../../core/services/dashboard.service';
import { AdminDashboard } from '../../../core/models/dashboard.model';
import { MetricCardComponent } from '../../../shared/components/metric-card/metric-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [MetricCardComponent, LoadingSpinnerComponent],
  template: `
    <div class="page-content animate-fade-in">
      <div class="page-header">
        <h1>Admin Dashboard</h1>
      </div>

      @if (loading()) {
        <app-loading-spinner message="Loading dashboard..." />
      } @else if (error()) {
        <div class="card">
          <p class="text-red">{{ error() }}</p>
        </div>
      } @else if (dashboard()) {
        <!-- Partner Counts -->
        <h3 class="section-title mb-3">Partner Counts</h3>
        <div class="metrics-row metrics-row--3 mb-4">
          <app-metric-card label="Consulting" [value]="dashboard()!.partnerCounts.consulting" color="blue" />
          <app-metric-card label="ISV" [value]="dashboard()!.partnerCounts.isv" color="purple" />
          <app-metric-card label="Reseller" [value]="dashboard()!.partnerCounts.reseller" color="amber" />
        </div>

        <!-- Deal Metrics -->
        <h3 class="section-title mb-3">Deal Metrics</h3>
        <div class="metrics-row metrics-row--3 mb-4">
          <app-metric-card label="Total Active" [value]="dashboard()!.dealMetrics.totalActive" color="blue" />
          <app-metric-card label="Avg. Deal Size" [value]="dashboard()!.dealMetrics.averageDealSize" color="green" [isCurrency]="true" />
          <app-metric-card label="Total Value" [value]="dashboard()!.dealMetrics.totalValue" color="amber" [isCurrency]="true" />
        </div>

        <!-- Quick link to full pipeline -->
        <div class="mt-4">
          <a href="/deals" class="btn btn--secondary">View Full Pipeline &rarr;</a>
        </div>
      }
    </div>
  `,
  styles: [`
    .section-title {
      font-size: 15px;
      font-weight: 600;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .metrics-row {
      display: grid;
      gap: 16px;
    }

    .metrics-row--3 {
      grid-template-columns: repeat(3, 1fr);
    }

    .table-footer {
      padding: 8px 14px;
    }

    @media (max-width: 768px) {
      .metrics-row--3 {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  dashboard = signal<AdminDashboard | null>(null);
  loading = signal(true);
  error = signal('');

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.dashboardService.getAdminDashboard().subscribe({
      next: (data) => {
        this.dashboard.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load admin dashboard data.');
        this.loading.set(false);
      }
    });
  }

  formatDate(date: string): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  formatCurrency(value: number): string {
    return '$' + value.toLocaleString('en-US');
  }
}
