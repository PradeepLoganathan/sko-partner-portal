import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PartnerService } from '../../../core/services/partner.service';
import { PartnerType } from '../../../core/models/enums';
import { CreatePartnerRequest, UpdatePartnerRequest } from '../../../core/models/partner.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-partner-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LoadingSpinnerComponent],
  template: `
    <div class="page-content animate-fade-in">
      <div class="page-header">
        <h1>{{ isEditMode() ? 'Edit Partner' : 'Add Partner' }}</h1>
        @if (isEditMode()) {
          <a [routerLink]="['/partners', partnerId]" class="btn btn--ghost">Back to Partner</a>
        } @else {
          <a routerLink="/partners" class="btn btn--ghost">Back to Partners</a>
        }
      </div>

      @if (loadingPartner()) {
        <app-loading-spinner message="Loading partner data..." />
      } @else {
        @if (errorMessage()) {
          <div class="error-banner mb-4">{{ errorMessage() }}</div>
        }

        @if (successMessage()) {
          <div class="success-banner mb-4">{{ successMessage() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="partner-form">
          <div class="card form-section">
            <h2 class="form-section__title">Partner Information</h2>
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">Company Name *</label>
                <input class="form-input" formControlName="companyName"
                       placeholder="e.g. Acme Consulting"
                       [class.error]="isInvalid('companyName')">
                @if (isInvalid('companyName')) {
                  <span class="form-error">Company name is required</span>
                }
              </div>
              <div class="form-group">
                <label class="form-label">Account Owner *</label>
                <input class="form-input" formControlName="accountOwner"
                       placeholder="e.g. John Smith"
                       [class.error]="isInvalid('accountOwner')">
                @if (isInvalid('accountOwner')) {
                  <span class="form-error">Account owner is required</span>
                }
              </div>
              <div class="form-group form-group--full">
                <label class="form-label">Company Address</label>
                <input class="form-input" formControlName="companyAddress"
                       placeholder="e.g. 123 Main St, San Francisco, CA">
              </div>
              <div class="form-group">
                <label class="form-label">Website</label>
                <input class="form-input" formControlName="website"
                       placeholder="e.g. https://acme.com">
              </div>
              <div class="form-group">
                <label class="form-label">Region *</label>
                <input class="form-input" formControlName="region"
                       placeholder="e.g. North America"
                       [class.error]="isInvalid('region')">
                @if (isInvalid('region')) {
                  <span class="form-error">Region is required</span>
                }
              </div>
              @if (!isEditMode()) {
                <div class="form-group">
                  <label class="form-label">Partner Type *</label>
                  <select class="form-select" formControlName="partnerType"
                          [class.error]="isInvalid('partnerType')">
                    <option value="">Select type...</option>
                    <option [value]="PartnerType.CONSULTING">Consulting</option>
                    <option [value]="PartnerType.ISV">ISV</option>
                    <option [value]="PartnerType.RESELLER">Reseller</option>
                  </select>
                  @if (isInvalid('partnerType')) {
                    <span class="form-error">Partner type is required</span>
                  }
                </div>
              } @else {
                <div class="form-group">
                  <label class="form-label">Partner Type</label>
                  <input class="form-input" [value]="partnerTypeDisplay" disabled>
                  <span class="form-hint">Partner type cannot be changed after creation</span>
                </div>
              }
            </div>
          </div>

          <!-- Actions -->
          <div class="form-actions">
            @if (isEditMode()) {
              <a [routerLink]="['/partners', partnerId]" class="btn btn--secondary">Cancel</a>
            } @else {
              <a routerLink="/partners" class="btn btn--secondary">Cancel</a>
            }
            <button type="submit" class="btn btn--primary btn--lg" [disabled]="submitting()">
              {{ submitting() ? 'Saving...' : (isEditMode() ? 'Save Changes' : 'Create Partner') }}
            </button>
          </div>
        </form>
      }
    </div>
  `,
  styles: [`
    .partner-form {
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
    }
  `]
})
export class PartnerFormComponent implements OnInit {
  form: FormGroup;
  isEditMode = signal(false);
  loadingPartner = signal(false);
  submitting = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  partnerId = '';
  partnerTypeDisplay = '';

  PartnerType = PartnerType;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private partnerService: PartnerService,
    private router: Router
  ) {
    this.form = this.fb.group({
      companyName: ['', Validators.required],
      accountOwner: ['', Validators.required],
      companyAddress: [''],
      website: [''],
      region: ['', Validators.required],
      partnerType: ['']
    });
  }

  ngOnInit(): void {
    this.partnerId = this.route.snapshot.paramMap.get('partnerId') ?? '';
    if (this.partnerId) {
      this.isEditMode.set(true);
      this.loadPartner();
    } else {
      // In create mode, partnerType is required
      this.form.get('partnerType')!.setValidators(Validators.required);
      this.form.get('partnerType')!.updateValueAndValidity();
    }
  }

  private loadPartner(): void {
    this.loadingPartner.set(true);
    this.partnerService.get(this.partnerId).subscribe({
      next: (partner) => {
        this.form.patchValue({
          companyName: partner.companyName,
          accountOwner: partner.accountOwner,
          companyAddress: partner.companyAddress,
          website: partner.website,
          region: partner.region
        });
        this.partnerTypeDisplay = partner.partnerType;
        this.loadingPartner.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load partner data.');
        this.loadingPartner.set(false);
      }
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
    this.successMessage.set('');

    if (this.isEditMode()) {
      const request: UpdatePartnerRequest = {
        companyName: this.form.value.companyName,
        accountOwner: this.form.value.accountOwner,
        companyAddress: this.form.value.companyAddress || '',
        website: this.form.value.website || '',
        region: this.form.value.region
      };
      this.partnerService.update(this.partnerId, request).subscribe({
        next: () => {
          this.submitting.set(false);
          this.router.navigate(['/partners', this.partnerId]);
        },
        error: (err) => {
          this.submitting.set(false);
          this.errorMessage.set(err.error?.error || 'Failed to update partner.');
        }
      });
    } else {
      const request: CreatePartnerRequest = {
        companyName: this.form.value.companyName,
        accountOwner: this.form.value.accountOwner,
        companyAddress: this.form.value.companyAddress || '',
        website: this.form.value.website || '',
        partnerType: this.form.value.partnerType as PartnerType,
        region: this.form.value.region
      };
      this.partnerService.create(request).subscribe({
        next: (res) => {
          this.submitting.set(false);
          this.router.navigate(['/partners']);
        },
        error: (err) => {
          this.submitting.set(false);
          this.errorMessage.set(err.error?.error || 'Failed to create partner.');
        }
      });
    }
  }
}
