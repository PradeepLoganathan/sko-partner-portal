import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContentService } from '../../../core/services/content.service';
import { FileUploadService, UploadResponse } from '../../../core/services/file-upload.service';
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
                        [class.error]="isInvalid('contentType')"
                        (change)="onContentTypeChange()">
                  <option value="">Select type...</option>
                  <option value="PDF">PDF</option>
                  <option value="SLIDE_DECK">Slide Deck</option>
                  <option value="EXTERNAL_LINK">External Link</option>
                </select>
                @if (isInvalid('contentType')) {
                  <span class="form-error">Content type is required</span>
                }
              </div>

              <!-- File Upload (for PDF / SLIDE_DECK) -->
              @if (isFileType()) {
                <div class="form-group">
                  <label class="form-label">Upload File *</label>
                  <div class="file-upload-area">
                    <input type="file" class="file-input"
                           [accept]="acceptedFileTypes()"
                           (change)="onFileSelected($event)"
                           #fileInput>
                    @if (!uploadedFileName() && !form.get('url')?.value) {
                      <button type="button" class="btn btn--secondary" (click)="fileInput.click()">
                        Choose File
                      </button>
                      <span class="form-hint">Max 8MB. Accepted: {{ acceptedFileTypes() }}</span>
                    } @else if (uploading()) {
                      <div class="upload-progress">
                        <div class="upload-progress__spinner"></div>
                        <span class="text-sm text-secondary">Uploading...</span>
                      </div>
                    } @else {
                      <div class="file-uploaded">
                        <span class="file-uploaded__name">{{ uploadedFileName() || 'Previously uploaded file' }}</span>
                        <button type="button" class="btn btn--ghost btn--sm" (click)="clearFile(fileInput)">Change</button>
                      </div>
                    }
                  </div>
                  @if (uploadError()) {
                    <span class="form-error">{{ uploadError() }}</span>
                  }
                  <!-- Hidden URL field auto-filled by upload -->
                  <input type="hidden" formControlName="url">
                </div>
              } @else {
                <!-- URL Input (for EXTERNAL_LINK) -->
                <div class="form-group">
                  <label class="form-label">URL *</label>
                  <input class="form-input" formControlName="url"
                         placeholder="https://..."
                         [class.error]="isInvalid('url')">
                  @if (isInvalid('url')) {
                    <span class="form-error">A valid URL is required</span>
                  }
                </div>
              }
            </div>
          </div>

          <!-- Tags -->
          <div class="card form-section">
            <h2 class="form-section__title">Tags &amp; Classification</h2>
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">Type</label>
                <select class="form-select" formControlName="tagType">
                  <option value="">Select...</option>
                  <option value="Data Sheet">Data Sheet</option>
                  <option value="Training Material">Training Material</option>
                  <option value="Case Study">Case Study</option>
                  <option value="Technical">Technical</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Sales">Sales</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Audience</label>
                <select class="form-select" formControlName="tagAudience">
                  <option value="">Select...</option>
                  <option value="Architect">Architect</option>
                  <option value="Technical">Technical</option>
                  <option value="Business">Business</option>
                  <option value="Executive">Executive</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Sales">Sales</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Use Case</label>
                <select class="form-select" formControlName="tagUseCase">
                  <option value="">Select...</option>
                  <option value="Platform">Platform</option>
                  <option value="AI/ML">AI/ML</option>
                  <option value="Migration">Migration</option>
                  <option value="Modernization">Modernization</option>
                  <option value="Greenfield">Greenfield</option>
                  <option value="Integration">Integration</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Industry</label>
                <select class="form-select" formControlName="tagIndustry">
                  <option value="">Select...</option>
                  <option value="General">General</option>
                  <option value="Finance">Finance</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Retail">Retail</option>
                  <option value="Technology">Technology</option>
                  <option value="Manufacturing">Manufacturing</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Product</label>
                <select class="form-select" formControlName="tagProduct">
                  <option value="">Select...</option>
                  <option value="Akka Platform">Akka Platform</option>
                  <option value="Akka Agents">Akka Agents</option>
                  <option value="Akka Serverless">Akka Serverless</option>
                  <option value="Akka Cloud">Akka Cloud</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Sales Stage</label>
                <select class="form-select" formControlName="tagSalesStage">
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
            <button type="submit" class="btn btn--primary btn--lg"
                    [disabled]="submitting() || uploading()">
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

    .file-upload-area {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .file-input {
      display: none;
    }

    .file-uploaded {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 12px;
      background: rgba(63, 185, 80, 0.08);
      border: 1px solid var(--color-green-muted);
      border-radius: var(--radius-md);
    }

    .file-uploaded__name {
      font-size: 13px;
      font-weight: 500;
      color: var(--color-green);
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .upload-progress {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 12px;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
    }

    .upload-progress__spinner {
      width: 16px;
      height: 16px;
      border: 2px solid var(--border-color);
      border-top-color: var(--color-blue);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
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
  uploading = signal(false);
  loadingExisting = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  uploadError = signal('');
  uploadedFileName = signal('');

  private contentId = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private contentService: ContentService,
    private fileUploadService: FileUploadService,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      contentType: ['', Validators.required],
      url: ['', Validators.required],
      tagType: [''],
      tagAudience: [''],
      tagUseCase: [''],
      tagIndustry: [''],
      tagProduct: [''],
      tagSalesStage: [''],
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
          tagType: item.tagType || '',
          tagAudience: item.tagAudience || '',
          tagUseCase: item.tagUseCase || '',
          tagIndustry: item.tagIndustry || '',
          tagProduct: item.tagProduct || '',
          tagSalesStage: item.tagSalesStage || '',
          featured: item.featured
        });
        if (item.contentType !== ContentType.EXTERNAL_LINK && item.url) {
          this.uploadedFileName.set(item.url.split('/').pop() || 'Uploaded file');
        }
        this.loadingExisting.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load content for editing.');
        this.loadingExisting.set(false);
      }
    });
  }

  isFileType(): boolean {
    const ct = this.form.get('contentType')?.value;
    return ct === ContentType.PDF || ct === ContentType.SLIDE_DECK;
  }

  onContentTypeChange(): void {
    const ct = this.form.get('contentType')?.value;
    // Clear URL when switching between file and link types
    if (ct === ContentType.EXTERNAL_LINK) {
      this.form.get('url')?.setValue('');
      this.uploadedFileName.set('');
      this.uploadError.set('');
    } else {
      this.form.get('url')?.setValue('');
      this.uploadedFileName.set('');
    }
  }

  acceptedFileTypes(): string {
    const ct = this.form.get('contentType')?.value;
    if (ct === ContentType.PDF) return '.pdf';
    if (ct === ContentType.SLIDE_DECK) return '.pptx,.ppt';
    return '.pdf,.pptx,.ppt,.docx,.doc,.xlsx,.xls,.png,.jpg,.jpeg,.gif,.svg';
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    // Validate size (8MB)
    if (file.size > 8 * 1024 * 1024) {
      this.uploadError.set('File too large. Maximum size is 8MB.');
      return;
    }

    this.uploading.set(true);
    this.uploadError.set('');
    this.uploadedFileName.set('');

    this.fileUploadService.upload(file).subscribe({
      next: (res: UploadResponse) => {
        this.form.get('url')?.setValue(res.url);
        this.uploadedFileName.set(res.fileName);
        this.uploading.set(false);
      },
      error: (err) => {
        this.uploading.set(false);
        this.uploadError.set(err.error?.error || 'Upload failed. Please try again.');
      }
    });
  }

  clearFile(fileInput: HTMLInputElement): void {
    fileInput.value = '';
    this.form.get('url')?.setValue('');
    this.uploadedFileName.set('');
    this.uploadError.set('');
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
        tagType: formValue.tagType,
        tagAudience: formValue.tagAudience,
        tagUseCase: formValue.tagUseCase,
        tagIndustry: formValue.tagIndustry,
        tagProduct: formValue.tagProduct,
        tagSalesStage: formValue.tagSalesStage,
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
        tagType: formValue.tagType,
        tagAudience: formValue.tagAudience,
        tagUseCase: formValue.tagUseCase,
        tagIndustry: formValue.tagIndustry,
        tagProduct: formValue.tagProduct,
        tagSalesStage: formValue.tagSalesStage,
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
