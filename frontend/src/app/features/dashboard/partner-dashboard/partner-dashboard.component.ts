import { Component, OnInit, signal } from '@angular/core';
import { DashboardService } from '../../../core/services/dashboard.service';
import { AuthService } from '../../../core/services/auth.service';
import { PartnerDashboard } from '../../../core/models/dashboard.model';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { MetricCardComponent } from '../../../shared/components/metric-card/metric-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-partner-dashboard',
  standalone: true,
  imports: [StatusBadgeComponent, MetricCardComponent, LoadingSpinnerComponent],
  template: `
    <div class="page-content animate-fade-in">
      <div class="page-header">
        <h1>My Dashboard</h1>
      </div>

      @if (loading()) {
        <app-loading-spinner message="Loading dashboard..." />
      } @else if (error()) {
        <div class="card">
          <p class="text-red">{{ error() }}</p>
        </div>
      } @else if (dashboard()) {
        <!-- Partner Info Card -->
        <div class="card partner-info-card mb-4">
          <div class="partner-info-row">
            <div class="partner-info-main">
              <h2 class="partner-company-name">{{ dashboard()!.partner.companyName }}</h2>
              <span class="text-secondary text-sm">{{ dashboard()!.partner.region }}</span>
            </div>
            <div class="partner-info-badges">
              <app-status-badge [status]="dashboard()!.partner.complianceStatus" />
              <app-status-badge
                [status]="dashboard()!.partner.active ? 'TRUE' : 'FALSE'"
                [label]="dashboard()!.partner.active ? 'Active' : 'Inactive'" />
            </div>
          </div>
        </div>

        <!-- Deal Summary -->
        <h3 class="section-title mb-3">Deal Summary</h3>

        <div class="metrics-grid mb-3">
          <app-metric-card label="Submitted" [value]="dashboard()!.dealSummary.submitted" color="blue" />
          <app-metric-card label="PM Review" [value]="dashboard()!.dealSummary.partnerManagerReview" color="amber" />
          <app-metric-card label="PM Approved" [value]="dashboard()!.dealSummary.partnerManagerApproved" color="green" />
          <app-metric-card label="CRO Review" [value]="dashboard()!.dealSummary.croReview" color="purple" />
        </div>

        <div class="metrics-grid mb-4">
          <app-metric-card label="Approved" [value]="dashboard()!.dealSummary.approved" color="green" />
          <app-metric-card label="Won" [value]="dashboard()!.dealSummary.won" color="green" />
          <app-metric-card label="Lost" [value]="dashboard()!.dealSummary.lost" color="amber" />
        </div>

        <div class="metrics-grid metrics-grid--wide mb-4">
          <app-metric-card label="Total Active" [value]="dashboard()!.dealSummary.totalActive" color="blue" />
          <app-metric-card label="Total Value" [value]="dashboard()!.dealSummary.totalValue" color="green" [isCurrency]="true" />
        </div>
      }
    </div>
  `,
  styles: [`
    .partner-info-card {
      padding: 24px;
    }

    .partner-info-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
    }

    .partner-company-name {
      font-size: 20px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 4px;
    }

    .partner-info-badges {
      display: flex;
      gap: 8px;
    }

    .section-title {
      font-size: 15px;
      font-weight: 600;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
    }

    .metrics-grid--wide {
      grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 768px) {
      .metrics-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .metrics-grid--wide {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class PartnerDashboardComponent implements OnInit {
  dashboard = signal<PartnerDashboard | null>(null);
  loading = signal(true);
  error = signal('');

  constructor(
    private dashboardService: DashboardService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    const partnerId = this.auth.partnerId();
    if (!partnerId) {
      this.error.set('No partner ID found. Please log in as a partner user.');
      this.loading.set(false);
      return;
    }

    this.dashboardService.getPartnerDashboard(partnerId).subscribe({
      next: (data) => {
        this.dashboard.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load dashboard data.');
        this.loading.set(false);
      }
    });
  }
}
