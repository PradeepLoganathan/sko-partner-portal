import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DealService } from '../../../core/services/deal.service';
import { AuthService } from '../../../core/services/auth.service';
import { Deal } from '../../../core/models/deal.model';
import { DealStage, DEAL_STAGE_LABELS, DEAL_STAGE_ORDER } from '../../../core/models/enums';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { StagePipelineComponent } from '../../../shared/components/stage-pipeline/stage-pipeline.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-deal-detail',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent, StagePipelineComponent, LoadingSpinnerComponent],
  template: `
    @if (loading()) {
      <app-loading-spinner message="Loading deal..." />
    } @else if (deal()) {
      <div class="page-content animate-fade-in">
        <div class="page-header">
          <div>
            <a routerLink="/deals" class="text-sm text-secondary">&larr; Back to Pipeline</a>
            <h1 class="mt-1">{{ deal()!.dealName }}</h1>
          </div>
          <div class="flex gap-2">
            @if (canAdvance()) {
              <button class="btn btn--primary" (click)="advanceDeal()">
                Advance to {{ nextStageLabel() }}
              </button>
            }
            @if (canClose()) {
              <button class="btn btn--primary" (click)="closeDeal('WON')">Mark Won</button>
              <button class="btn btn--danger" (click)="closeDeal('LOST')">Mark Lost</button>
            }
          </div>
        </div>

        <!-- Deal header summary -->
        <div class="deal-summary card mb-4">
          <div class="deal-summary__row">
            <div class="deal-summary__item">
              <span class="text-sm text-secondary">Deal Name</span>
              <span class="font-semibold">{{ deal()!.dealName }}</span>
            </div>
            <div class="deal-summary__item">
              <span class="text-sm text-secondary">Amount</span>
              <span class="font-semibold">{{ formatCurrency(deal()!.estimatedValue) }}</span>
            </div>
            <div class="deal-summary__item">
              <span class="text-sm text-secondary">Close Date</span>
              <span class="font-semibold">{{ formatDate(deal()!.closeDate) }}</span>
            </div>
          </div>
        </div>

        <!-- Stage Pipeline -->
        <div class="card mb-4">
          <app-stage-pipeline [currentStage]="deal()!.stage" />
        </div>

        @if (actionMessage()) {
          <div class="success-banner mb-4">{{ actionMessage() }}</div>
        }
        @if (actionError()) {
          <div class="error-banner mb-4">{{ actionError() }}</div>
        }

        <!-- Deal Details -->
        <div class="details-grid">
          <div class="card">
            <h3 class="section-title">Deal Information</h3>
            <div class="detail-list">
              <div class="detail-item">
                <span class="detail-label">Stage</span>
                <app-status-badge [status]="deal()!.stage" />
              </div>
              <div class="detail-item">
                <span class="detail-label">Registration Type</span>
                <span>{{ deal()!.registrationType }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Group</span>
                <span>{{ deal()!.group }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Partner Contact</span>
                <span>{{ deal()!.partnerContact }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Submitted</span>
                <span class="text-muted">{{ formatDate(deal()!.submissionDate) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Last Updated</span>
                <span class="text-muted">{{ formatDate(deal()!.lastUpdatedDate) }}</span>
              </div>
            </div>
          </div>

          <div class="card">
            <h3 class="section-title">Company Profile</h3>
            <div class="detail-list">
              <div class="detail-item">
                <span class="detail-label">Customer</span>
                <span class="font-semibold">{{ deal()!.customerName }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Project</span>
                <span>{{ deal()!.projectName }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Estimated Value</span>
                <span class="font-semibold">{{ formatCurrency(deal()!.estimatedValue) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Close Date</span>
                <span>{{ formatDate(deal()!.closeDate) }}</span>
              </div>
            </div>
            @if (deal()!.notes) {
              <div class="mt-3">
                <span class="detail-label">Notes</span>
                <p class="text-sm mt-1" style="white-space: pre-wrap;">{{ deal()!.notes }}</p>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .deal-summary__row {
      display: flex;
      gap: 40px;
    }

    .deal-summary__item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .details-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .section-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 16px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--border-color);
    }

    .detail-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .detail-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .detail-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.3px;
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
export class DealDetailComponent implements OnInit {
  deal = signal<Deal | null>(null);
  loading = signal(true);
  actionMessage = signal('');
  actionError = signal('');

  private dealId = '';

  constructor(
    private route: ActivatedRoute,
    private dealService: DealService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.dealId = this.route.snapshot.paramMap.get('dealId') ?? '';
    this.loadDeal();
  }

  loadDeal(): void {
    this.loading.set(true);
    this.dealService.get(this.dealId).subscribe({
      next: (deal) => { this.deal.set(deal); this.loading.set(false); },
      error: () => { this.loading.set(false); }
    });
  }

  canAdvance(): boolean {
    if (!this.deal() || !this.auth.isAdmin()) return false;
    const stage = this.deal()!.stage;
    return stage !== DealStage.WON && stage !== DealStage.LOST && stage !== DealStage.APPROVED;
  }

  canClose(): boolean {
    if (!this.deal() || !this.auth.isAdmin()) return false;
    return this.deal()!.stage === DealStage.APPROVED;
  }

  nextStageLabel(): string {
    if (!this.deal()) return '';
    const idx = DEAL_STAGE_ORDER.indexOf(this.deal()!.stage);
    if (idx < 0 || idx >= DEAL_STAGE_ORDER.length - 1) return '';
    const next = DEAL_STAGE_ORDER[idx + 1];
    // Skip terminal stages
    if (next === DealStage.WON || next === DealStage.LOST) return '';
    return DEAL_STAGE_LABELS[next];
  }

  advanceDeal(): void {
    if (!this.deal()) return;
    const idx = DEAL_STAGE_ORDER.indexOf(this.deal()!.stage);
    const nextStage = DEAL_STAGE_ORDER[idx + 1];
    if (!nextStage || nextStage === DealStage.WON || nextStage === DealStage.LOST) return;

    this.actionMessage.set('');
    this.actionError.set('');

    this.dealService.advance(this.dealId, { toStage: nextStage }).subscribe({
      next: () => {
        this.actionMessage.set(`Deal advanced to ${DEAL_STAGE_LABELS[nextStage]}`);
        this.loadDeal();
      },
      error: (err) => {
        this.actionError.set(err.error?.error || 'Failed to advance deal stage.');
      }
    });
  }

  closeDeal(outcome: 'WON' | 'LOST'): void {
    this.actionMessage.set('');
    this.actionError.set('');

    this.dealService.close(this.dealId, { outcome }).subscribe({
      next: () => {
        this.actionMessage.set(`Deal marked as ${outcome}`);
        this.loadDeal();
      },
      error: (err) => {
        this.actionError.set(err.error?.error || 'Failed to close deal.');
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
