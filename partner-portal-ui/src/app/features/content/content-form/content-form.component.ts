import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContentService } from '../../../core/services/content.service';
import { AuthService } from '../../../core/services/auth.service';
import { CreateContentRequest, UpdateContentRequest } from '../../../core/models/content.model';
import { ContentType } from '../../../core/models/enums';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-content-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LoadingSpinnerComponent],
  template: `
    @if (loadingExisting()) {
      <app-loading-spinner message="Loading content..." />
    } @else {
      <div class="page-content animate-fade-in">
        <div class="page-header">
          <h1>{{ isEditMode ? 'Edit Resource' : 'New Resource' }}</h1>
          <a routerLink="/content" class="btn btn--ghost">Back to Library</a>
        </div>

        @if (errorMessage()) {
          <div class="error-banner mb-4">{{ errorMessage() }}</div>
        }

        @if (successMessage()) {
          <div class="success-banner mb-4">{{ successMessage() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="content-form">
          <!-- Basic Information -->
          <div class="card form-section">
            <h2 class="form-section__title">Basic Information</h2>
            <div class="form-grid">
              <div class="form-group form-group--full">
                <label class="form-label">Title *</label>
                <input class="form-input" formControlName="title"
                       placeholder="e.g. Akka Platform Overview Deck"
                       [class.error]="isInvalid('title')">
                @if (isInvalid('title')) {
                  <span class="form-error">Title is required</span>
                }
              </div>
              <div class="form-group form-group--full">
                <label class="form-label">Description *</label>
                <textarea class="form-textarea" formControlName="description" rows="4"
                          placeholder="Describe this resource..."
                          [class.error]="isInvalid('description')"></textarea>
                @if (isInvalid('description')) {
                  <span class="form-error">Description is required</span>
                }
              </div>
              <div class="form-group">
                <label class="form-label">Content Type *</label>
                <select class="form-select" formControlName="contentType"
                        [class.error]="isInvalid('contentType')">
                  <option value="">Select type...</option>
                  <option value="PDF">PDF</option>
                  <option value="SLIDE_DECK">Slide Deck</option>
                  <option value="EXTERNAL_LINK">External Link</option>
                </select>
                @if (isInvalid('contentType')) {
                  <span class="form-error">Content type is required</span>
                }
              </div>
              <div class="form-group">
                <label class="form-label">URL *</label>
                <input class="form-input" formControlName="url"
                       placeholder="https://..."
                       [class.error]="isInvalid('url')">
                @if (isInvalid('url')) {
                  <span class="form-error">A valid URL is required</span>
                }
              </div>
            </div>
          </div>

          <!-- Tags -->
          <div class="card form-section" formGroupName="tags">
            <h2 class="form-section__title">Tags &amp; Classification</h2>
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">Type</label>
                <select class="form-select" formControlName="type">
                  <option value="">Select...</option>
                  <option value="Technical">Technical</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Sales">Sales</option>
                  <option value="Training">Training</option>
                  <option value="Case Study">Case Study</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Audience</label>
                <select class="form-select" formControlName="audience">
                  <option value="">Select...</option>
                  <option value="Technical">Technical</option>
                  <option value="Business">Business</option>
                  <option value="Executive">Executive</option>
                  <option value="Sales">Sales</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Use Case</label>
                <select class="form-select" formControlName="useCase">
                  <option value="">Select...</option>
                  <option value="Migration">Migration</option>
                  <option value="Modernization">Modernization</option>
                  <option value="Greenfield">Greenfield</option>
                  <option value="Integration">Integration</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Industry</label>
                <select class="form-select" formControlName="industry">
                  <option value="">Select...</option>
                  <option value="Finance">Finance</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Retail">Retail</option>
                  <option value="Technology">Technology</option>
                  <option value="Manufacturing">Manufacturing</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Product</label>
                <select class="form-select" formControlName="product">
                  <option value="">Select...</option>
                  <option value="Akka Platform">Akka Platform</option>
                  <option value="Akka Serverless">Akka Serverless</option>
                  <option value="Akka Cloud">Akka Cloud</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Sales Stage</label>
                <select class="form-select" formControlName="salesStage">
                  <option value="">Select...</option>
                  <option value="Discovery">Discovery</option>
                  <option value="Evaluation">Evaluation</option>
                  <option value="Proposal">Proposal</option>
                  <option value="Negotiation">Negotiation</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Options -->
          <div class="card form-section">
            <h2 class="form-section__title">Options</h2>
            <label class="checkbox-label">
              <input type="checkbox" formControlName="featured">
              <span>Featured resource</span>
            </label>
            <span class="form-hint">Featured resources appear in a highlighted section at the top of the library.</span>
          </div>

          <!-- Actions -->
          <div class="form-actions">
            <a routerLink="/content" class="btn btn--secondary">Cancel</a>
            <button type="submit" class="btn btn--primary btn--lg" [disabled]="submitting()">
              {{ submitting() ? 'Saving...' : (isEditMode ? 'Update Resource' : 'Create Resource') }}
            </button>
          </div>
        </form>
      </div>
    }
  `,
  styles: [`
    .content-form {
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

    .checkbox-label {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: var(--text-primary);
      cursor: pointer;
      margin-bottom: 6px;

      input[type="checkbox"] {
        width: 16px;
        height: 16px;
        accent-color: var(--color-blue);
        cursor: pointer;
      }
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
export class ContentFormComponent implements OnInit {
  form: FormGroup;
  isEditMode = false;
  submitting = signal(false);
  loadingExisting = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  private contentId = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private contentService: ContentService,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      contentType: ['', Validators.required],
      url: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
      tags: this.fb.group({
        type: [''],
        audience: [''],
        useCase: [''],
        industry: [''],
        product: [''],
        salesStage: ['']
      }),
      featured: [false]
    });
  }

  ngOnInit(): void {
    this.contentId = this.route.snapshot.paramMap.get('contentId') ?? '';
    if (this.contentId) {
      this.isEditMode = true;
      this.loadExisting();
    }
  }

  loadExisting(): void {
    this.loadingExisting.set(true);
    this.contentService.get(this.contentId).subscribe({
      next: (item) => {
        this.form.patchValue({
          title: item.title,
          description: item.description,
          contentType: item.contentType,
          url: item.url,
          tags: {
            type: item.tags.type || '',
            audience: item.tags.audience || '',
            useCase: item.tags.useCase || '',
            industry: item.tags.industry || '',
            product: item.tags.product || '',
            salesStage: item.tags.salesStage || ''
          },
          featured: item.featured
        });
        this.loadingExisting.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load content for editing.');
        this.loadingExisting.set(false);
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

    const formValue = this.form.value;

    if (this.isEditMode) {
      const request: UpdateContentRequest = {
        title: formValue.title,
        description: formValue.description,
        contentType: formValue.contentType as ContentType,
        url: formValue.url,
        tags: formValue.tags,
        featured: formValue.featured
      };

      this.contentService.update(this.contentId, request).subscribe({
        next: () => {
          this.submitting.set(false);
          this.router.navigate(['/content', this.contentId]);
        },
        error: (err) => {
          this.submitting.set(false);
          this.errorMessage.set(err.error?.error || 'Failed to update resource.');
        }
      });
    } else {
      const request: CreateContentRequest = {
        title: formValue.title,
        description: formValue.description,
        contentType: formValue.contentType as ContentType,
        url: formValue.url,
        tags: formValue.tags,
        featured: formValue.featured
      };

      this.contentService.create(request).subscribe({
        next: (res) => {
          this.submitting.set(false);
          this.router.navigate(['/content', res.contentId]);
        },
        error: (err) => {
          this.submitting.set(false);
          this.errorMessage.set(err.error?.error || 'Failed to create resource.');
        }
      });
    }
  }
}
