import { Component, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DealService } from '../../../core/services/deal.service';
import { AuthService } from '../../../core/services/auth.service';
import { RegisterDealRequest } from '../../../core/models/deal.model';

@Component({
  selector: 'app-deal-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-content animate-fade-in">
      <div class="page-header">
        <h1>Register Deal</h1>
        <a routerLink="/deals" class="btn btn--ghost">Back to Pipeline</a>
      </div>

      @if (errorMessage()) {
        <div class="error-banner mb-4">{{ errorMessage() }}</div>
      }

      @if (successId()) {
        <div class="success-banner mb-4">
          Deal registered successfully!
          <a [routerLink]="['/deals', successId()]">View deal &rarr;</a>
        </div>
      }

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="deal-form">
        <!-- Section: Deal Information -->
        <div class="card form-section">
          <h2 class="form-section__title">Deal Information</h2>
          <div class="form-grid">
            <div class="form-group form-group--full">
              <label class="form-label">Deal Name *</label>
              <input class="form-input" formControlName="dealName"
                     placeholder="e.g. BigCorp - Cloud Migration - Acme"
                     [class.error]="isInvalid('dealName')">
              @if (isInvalid('dealName')) {
                <span class="form-error">Deal name is required</span>
              }
            </div>
            <div class="form-group">
              <label class="form-label">Registration Type *</label>
              <select class="form-select" formControlName="registrationType"
                      [class.error]="isInvalid('registrationType')">
                <option value="">Select type...</option>
                <option value="New Business">New Business</option>
                <option value="Expansion">Expansion</option>
                <option value="Renewal">Renewal</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Partner Contact *</label>
              <input class="form-input" formControlName="partnerContact"
                     placeholder="Contact name"
                     [class.error]="isInvalid('partnerContact')">
            </div>
            <div class="form-group">
              <label class="form-label">Group *</label>
              <select class="form-select" formControlName="group"
                      [class.error]="isInvalid('group')">
                <option value="">Select group...</option>
                <option value="Enterprise">Enterprise</option>
                <option value="Mid-Market">Mid-Market</option>
                <option value="SMB">SMB</option>
                <option value="Strategic">Strategic</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Section: Company Profile -->
        <div class="card form-section">
          <h2 class="form-section__title">Company Profile</h2>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Customer Company Name *</label>
              <input class="form-input" formControlName="customerName"
                     placeholder="e.g. BigCorp"
                     [class.error]="isInvalid('customerName')">
              @if (isInvalid('customerName')) {
                <span class="form-error">Customer name is required</span>
              }
            </div>
            <div class="form-group">
              <label class="form-label">Customer Project Name *</label>
              <input class="form-input" formControlName="projectName"
                     placeholder="e.g. Cloud Migration"
                     [class.error]="isInvalid('projectName')">
              @if (isInvalid('projectName')) {
                <span class="form-error">Project name is required</span>
              }
              <span class="form-hint">90-day exclusivity applies per customer + project combination</span>
            </div>
          </div>
        </div>

        <!-- Section: Deal Details -->
        <div class="card form-section">
          <h2 class="form-section__title">Deal Details</h2>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Close Date *</label>
              <input type="date" class="form-input" formControlName="closeDate"
                     [class.error]="isInvalid('closeDate')">
            </div>
            <div class="form-group">
              <label class="form-label">Estimated Value ($) *</label>
              <input type="number" class="form-input" formControlName="estimatedValue"
                     placeholder="500000" min="0"
                     [class.error]="isInvalid('estimatedValue')">
            </div>
          </div>
        </div>

        <!-- Section: Notes -->
        <div class="card form-section">
          <h2 class="form-section__title">Notes</h2>
          <div class="form-group">
            <label class="form-label">Additional Notes</label>
            <textarea class="form-textarea" formControlName="notes" rows="4"
                      placeholder="Any additional context about this deal..."></textarea>
          </div>
        </div>

        <!-- Actions -->
        <div class="form-actions">
          <a routerLink="/deals" class="btn btn--secondary">Cancel</a>
          <button type="submit" class="btn btn--primary btn--lg" [disabled]="submitting()">
            {{ submitting() ? 'Submitting...' : 'Submit Deal Registration' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .deal-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
      max-width: 800px;
    }

    .form-section__title {
      font-size: 16px;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border-color);
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .form-group--full {
      grid-column: 1 / -1;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      padding-top: 8px;
    }

    .error-banner {
      padding: 12px 16px;
      background: rgba(248, 81, 73, 0.12);
      border: 1px solid var(--color-red-muted);
      border-radius: var(--radius-md);
      color: var(--color-red);
      font-size: 13px;
      font-weight: 500;
    }

    .success-banner {
      padding: 12px 16px;
      background: rgba(63, 185, 80, 0.12);
      border: 1px solid var(--color-green-muted);
      border-radius: var(--radius-md);
      color: var(--color-green);
      font-size: 13px;
      font-weight: 500;

      a { color: var(--color-green); text-decoration: underline; margin-left: 8px; }
    }
  `]
})
export class DealRegisterComponent {
  form: FormGroup;
  submitting = signal(false);
  errorMessage = signal('');
  successId = signal('');

  constructor(
    private fb: FormBuilder,
    private dealService: DealService,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      dealName: ['', Validators.required],
      customerName: ['', Validators.required],
      projectName: ['', Validators.required],
      estimatedValue: [null, [Validators.required, Validators.min(1)]],
      closeDate: ['', Validators.required],
      registrationType: ['', Validators.required],
      partnerContact: ['', Validators.required],
      group: ['', Validators.required],
      notes: ['']
    });
  }

  isInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && control.touched;
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.submitting.set(true);
    this.errorMessage.set('');
    this.successId.set('');

    const request: RegisterDealRequest = {
      ...this.form.value,
      partnerId: this.auth.partnerId() ?? '',
      estimatedValue: Number(this.form.value.estimatedValue)
    };

    this.dealService.register(request).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.successId.set(res.dealId);
        this.form.reset();
      },
      error: (err) => {
        this.submitting.set(false);
        if (err.status === 409) {
          this.errorMessage.set(err.error?.error ||
            'Exclusivity conflict: this customer + project combination is already registered by another partner within the 90-day window.');
        } else {
          this.errorMessage.set(err.error?.error || 'Failed to register deal. Please try again.');
        }
      }
    });
  }
}
