import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PartnerService } from '../../../core/services/partner.service';
import { AuthService } from '../../../core/services/auth.service';
import { Partner, PartnerUser } from '../../../core/models/partner.model';
import { ComplianceStatus, AllboundStatus, UserRole } from '../../../core/models/enums';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-partner-detail',
  standalone: true,
  imports: [RouterLink, FormsModule, StatusBadgeComponent, LoadingSpinnerComponent],
  template: `
    @if (loading()) {
      <app-loading-spinner message="Loading partner..." />
    } @else if (partner()) {
      <div class="page-content animate-fade-in">
        <div class="page-header">
          <div>
            <a routerLink="/partners" class="text-sm text-secondary">&larr; Back to Partners</a>
            <h1 class="mt-1">{{ partner()!.companyName }}</h1>
          </div>
          @if (auth.isAdmin()) {
            <a [routerLink]="['/partners', partnerId, 'edit']" class="btn btn--secondary">Edit Partner</a>
          }
        </div>

        @if (actionMessage()) {
          <div class="success-banner mb-4">{{ actionMessage() }}</div>
        }
        @if (actionError()) {
          <div class="error-banner mb-4">{{ actionError() }}</div>
        }

        <!-- Partner Info Card -->
        <div class="card mb-4">
          <h3 class="section-title">Partner Information</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">Company Name</span>
              <span class="font-semibold">{{ partner()!.companyName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Account Owner</span>
              <span>{{ partner()!.accountOwner }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Address</span>
              <span>{{ partner()!.companyAddress || '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Website</span>
              @if (partner()!.website) {
                <a [href]="partner()!.website" target="_blank" rel="noopener">{{ partner()!.website }}</a>
              } @else {
                <span>-</span>
              }
            </div>
            <div class="detail-item">
              <span class="detail-label">Type</span>
              <span>{{ partner()!.partnerType }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Region</span>
              <span>{{ partner()!.region }}</span>
            </div>
          </div>
        </div>

        <!-- Status Cards Row -->
        <div class="status-cards-row mb-4">
          <!-- Compliance Status -->
          <div class="card status-card">
            <div class="status-card__header">
              <span class="detail-label">Compliance Status</span>
              <app-status-badge [status]="partner()!.complianceStatus" />
            </div>
            @if (auth.isAdmin()) {
              <div class="status-card__actions mt-3">
                <select class="form-select" [ngModel]="partner()!.complianceStatus"
                        (ngModelChange)="onComplianceChange($event)">
                  <option [value]="ComplianceStatus.COMPLIANT">Compliant</option>
                  <option [value]="ComplianceStatus.EXPIRED">Expired</option>
                  <option [value]="ComplianceStatus.PENDING">Pending</option>
                </select>
              </div>
            }
          </div>

          <!-- Allbound Status -->
          <div class="card status-card">
            <div class="status-card__header">
              <span class="detail-label">Allbound Status</span>
              <app-status-badge [status]="partner()!.allboundStatus" />
            </div>
            @if (auth.isAdmin()) {
              <div class="status-card__actions mt-3">
                <select class="form-select" [ngModel]="partner()!.allboundStatus"
                        (ngModelChange)="onAllboundChange($event)">
                  <option [value]="AllboundStatus.ACTIVE">Active</option>
                  <option [value]="AllboundStatus.INACTIVE">Inactive</option>
                  <option [value]="AllboundStatus.PENDING">Pending</option>
                </select>
              </div>
            }
          </div>

          <!-- Active Status -->
          <div class="card status-card">
            <div class="status-card__header">
              <span class="detail-label">Active Status</span>
              <app-status-badge [status]="String(partner()!.active)" [label]="partner()!.active ? 'Active' : 'Inactive'" />
            </div>
            @if (auth.isAdmin()) {
              <div class="status-card__actions mt-3">
                <select class="form-select" [ngModel]="String(partner()!.active)"
                        (ngModelChange)="onActiveChange($event)">
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            }
          </div>
        </div>

        <!-- User Management -->
        <div class="card">
          <div class="flex items-center justify-between mb-3">
            <h3 class="section-title m-0" style="border: none; padding: 0;">Users ({{ partner()!.users.length }})</h3>
          </div>

          @if (partner()!.users.length === 0) {
            <p class="text-secondary text-sm">No users assigned to this partner.</p>
          } @else {
            <table class="table table--compact">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  @if (auth.isAdmin()) {
                    <th class="text-right">Actions</th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (user of partner()!.users; track user.email) {
                  <tr>
                    <td>{{ user.name }}</td>
                    <td class="text-secondary">{{ user.email }}</td>
                    <td class="text-sm">{{ user.role }}</td>
                    @if (auth.isAdmin()) {
                      <td class="text-right">
                        <button class="btn btn--danger btn--sm" (click)="removeUser(user.email)">Remove</button>
                      </td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          }

          <!-- Add User Form -->
          @if (auth.isAdmin()) {
            <div class="add-user-section mt-4">
              <h4 class="text-sm font-semibold text-secondary mb-3" style="text-transform: uppercase; letter-spacing: 0.5px;">Add User</h4>
              <div class="add-user-row">
                <div class="form-group">
                  <input class="form-input" placeholder="Name"
                         [(ngModel)]="newUser.name">
                </div>
                <div class="form-group">
                  <input class="form-input" type="email" placeholder="Email"
                         [(ngModel)]="newUser.email">
                </div>
                <div class="form-group">
                  <select class="form-select" [(ngModel)]="newUser.role">
                    <option value="">Select role...</option>
                    <option [value]="UserRole.ENGINEER">Engineer</option>
                    <option [value]="UserRole.SELLER">Seller</option>
                  </select>
                </div>
                <button class="btn btn--primary btn--sm" (click)="addUser()"
                        [disabled]="!newUser.name || !newUser.email || !newUser.role">
                  Add User
                </button>
              </div>
            </div>
          }
        </div>
      </div>
    } @else {
      <div class="page-content">
        <div class="empty-state">
          <div class="empty-state__title">Partner not found</div>
          <div class="empty-state__description">
            <a routerLink="/partners">Back to Partners</a>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .detail-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .detail-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .section-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 16px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--border-color);
    }

    .status-cards-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }

    .status-card__header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .add-user-section {
      padding-top: 16px;
      border-top: 1px solid var(--border-color);
    }

    .add-user-row {
      display: flex;
      gap: 12px;
      align-items: flex-end;

      .form-group { flex: 1; min-width: 120px; }
    }

    .error-banner {
      padding: 12px 16px;
      background: rgba(248, 81, 73, 0.12);
      border: 1px solid var(--color-red-muted);
      border-radius: var(--radius-md);
      color: var(--color-red);
      font-size: 13px;
    }

    .success-banner {
      padding: 12px 16px;
      background: rgba(63, 185, 80, 0.12);
      border: 1px solid var(--color-green-muted);
      border-radius: var(--radius-md);
      color: var(--color-green);
      font-size: 13px;
    }
  `]
})
export class PartnerDetailComponent implements OnInit {
  partner = signal<Partner | null>(null);
  loading = signal(true);
  actionMessage = signal('');
  actionError = signal('');

  partnerId = '';

  newUser: { name: string; email: string; role: string } = { name: '', email: '', role: '' };

  ComplianceStatus = ComplianceStatus;
  AllboundStatus = AllboundStatus;
  UserRole = UserRole;
  String = String;

  constructor(
    private route: ActivatedRoute,
    private partnerService: PartnerService,
    public auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.partnerId = this.route.snapshot.paramMap.get('partnerId') ?? '';
    this.loadPartner();
  }

  loadPartner(): void {
    this.loading.set(true);
    this.partnerService.get(this.partnerId).subscribe({
      next: (partner) => { this.partner.set(partner); this.loading.set(false); },
      error: () => { this.partner.set(null); this.loading.set(false); }
    });
  }

  onComplianceChange(status: string): void {
    this.clearMessages();
    this.partnerService.updateComplianceStatus(this.partnerId, status).subscribe({
      next: () => { this.actionMessage.set('Compliance status updated.'); this.loadPartner(); },
      error: (err) => { this.actionError.set(err.error?.error || 'Failed to update compliance status.'); }
    });
  }

  onAllboundChange(status: string): void {
    this.clearMessages();
    this.partnerService.updateAllboundStatus(this.partnerId, status).subscribe({
      next: () => { this.actionMessage.set('Allbound status updated.'); this.loadPartner(); },
      error: (err) => { this.actionError.set(err.error?.error || 'Failed to update allbound status.'); }
    });
  }

  onActiveChange(value: string): void {
    this.clearMessages();
    const active = value === 'true';
    this.partnerService.updateActiveStatus(this.partnerId, active).subscribe({
      next: () => { this.actionMessage.set('Active status updated.'); this.loadPartner(); },
      error: (err) => { this.actionError.set(err.error?.error || 'Failed to update active status.'); }
    });
  }

  addUser(): void {
    if (!this.newUser.name || !this.newUser.email || !this.newUser.role) return;
    this.clearMessages();
    this.partnerService.addUser(this.partnerId, {
      name: this.newUser.name,
      email: this.newUser.email,
      role: this.newUser.role as UserRole
    }).subscribe({
      next: () => {
        this.actionMessage.set(`User ${this.newUser.email} added.`);
        this.newUser = { name: '', email: '', role: '' };
        this.loadPartner();
      },
      error: (err) => { this.actionError.set(err.error?.error || 'Failed to add user.'); }
    });
  }

  removeUser(email: string): void {
    this.clearMessages();
    this.partnerService.removeUser(this.partnerId, email).subscribe({
      next: () => { this.actionMessage.set(`User ${email} removed.`); this.loadPartner(); },
      error: (err) => { this.actionError.set(err.error?.error || 'Failed to remove user.'); }
    });
  }

  private clearMessages(): void {
    this.actionMessage.set('');
    this.actionError.set('');
  }
}
