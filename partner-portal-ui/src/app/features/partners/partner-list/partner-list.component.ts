import { Component, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PartnerService } from '../../../core/services/partner.service';
import { PartnerListItem, PartnerFilters } from '../../../core/models/partner.model';
import { PartnerType, ComplianceStatus } from '../../../core/models/enums';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-partner-list',
  standalone: true,
  imports: [FormsModule, RouterLink, StatusBadgeComponent, LoadingSpinnerComponent],
  template: `
    <div class="page-content animate-fade-in">
      <div class="page-header">
        <h1>Partners</h1>
        <a routerLink="/partners/new" class="btn btn--primary">+ Add Partner</a>
      </div>

      <!-- Filters -->
      <div class="card filter-bar mb-4">
        <div class="filter-row">
          <div class="form-group">
            <label class="form-label">Region</label>
            <input class="form-input" placeholder="Filter by region..."
                   [(ngModel)]="filters.region">
          </div>
          <div class="form-group">
            <label class="form-label">Type</label>
            <select class="form-select" [(ngModel)]="filters.type">
              <option value="">All Types</option>
              <option [value]="PartnerType.CONSULTING">Consulting</option>
              <option [value]="PartnerType.ISV">ISV</option>
              <option [value]="PartnerType.RESELLER">Reseller</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Compliance</label>
            <select class="form-select" [(ngModel)]="filters.compliance">
              <option value="">All Statuses</option>
              <option [value]="ComplianceStatus.COMPLIANT">Compliant</option>
              <option [value]="ComplianceStatus.EXPIRED">Expired</option>
              <option [value]="ComplianceStatus.PENDING">Pending</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Active</label>
            <select class="form-select" [(ngModel)]="filters.activeStr">
              <option value="">All</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
          <div class="form-group filter-actions">
            <button class="btn btn--primary btn--sm" (click)="loadPartners()">Apply</button>
            <button class="btn btn--ghost btn--sm" (click)="clearFilters()">Clear</button>
          </div>
        </div>
      </div>

      <!-- Table -->
      @if (loading()) {
        <app-loading-spinner message="Loading partners..." />
      } @else if (partners().length === 0) {
        <div class="empty-state">
          <div class="empty-state__icon">&#127970;</div>
          <div class="empty-state__title">No partners found</div>
          <div class="empty-state__description">Add a new partner to get started or adjust your filters.</div>
        </div>
      } @else {
        <div class="card p-0">
          <table class="table">
            <thead>
              <tr>
                <th>Company Name</th>
                <th>Account Owner</th>
                <th>Type</th>
                <th>Region</th>
                <th>Compliance</th>
                <th>Allbound</th>
                <th>Active</th>
                <th>Users</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              @for (partner of partners(); track partner.partnerId) {
                <tr class="clickable" (click)="openPartner(partner.partnerId)">
                  <td>
                    <a [routerLink]="['/partners', partner.partnerId]" class="partner-name-link">{{ partner.companyName }}</a>
                  </td>
                  <td>{{ partner.accountOwner }}</td>
                  <td class="text-sm">{{ partner.partnerType }}</td>
                  <td>{{ partner.region }}</td>
                  <td><app-status-badge [status]="partner.complianceStatus" /></td>
                  <td><app-status-badge [status]="partner.allboundStatus" /></td>
                  <td><app-status-badge [status]="String(partner.active)" [label]="partner.active ? 'Active' : 'Inactive'" /></td>
                  <td class="text-center">{{ partner.userCount }}</td>
                  <td class="text-muted text-sm">{{ formatDate(partner.dateCreated) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="table-footer text-sm text-muted mt-2">
          Showing {{ partners().length }} partners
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

    .partner-name-link {
      font-weight: 500;
      &:hover { text-decoration: underline; }
    }

    .table-footer {
      padding: 8px 14px;
    }
  `]
})
export class PartnerListComponent implements OnInit {
  partners = signal<PartnerListItem[]>([]);
  loading = signal(true);

  filters: { region?: string; type?: string; compliance?: string; activeStr?: string } = {};

  PartnerType = PartnerType;
  ComplianceStatus = ComplianceStatus;
  String = String;

  constructor(
    private partnerService: PartnerService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadPartners();
  }

  loadPartners(): void {
    this.loading.set(true);
    const apiFilters: PartnerFilters = {};
    if (this.filters.region) apiFilters.region = this.filters.region;
    if (this.filters.type) apiFilters.type = this.filters.type as PartnerType;
    if (this.filters.compliance) apiFilters.compliance = this.filters.compliance as ComplianceStatus;
    if (this.filters.activeStr) apiFilters.active = this.filters.activeStr === 'true';

    this.partnerService.list(apiFilters).subscribe({
      next: (res) => {
        this.partners.set(res.partners);
        this.loading.set(false);
      },
      error: () => {
        this.partners.set([]);
        this.loading.set(false);
      }
    });
  }

  clearFilters(): void {
    this.filters = {};
    this.loadPartners();
  }

  openPartner(partnerId: string): void {
    this.router.navigate(['/partners', partnerId]);
  }

  formatDate(date: string): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }
}
