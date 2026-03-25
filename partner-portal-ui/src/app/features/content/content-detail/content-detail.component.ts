import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ContentService } from '../../../core/services/content.service';
import { AuthService } from '../../../core/services/auth.service';
import { ContentItem } from '../../../core/models/content.model';
import { ContentType } from '../../../core/models/enums';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-content-detail',
  standalone: true,
  imports: [RouterLink, LoadingSpinnerComponent],
  template: `
    @if (loading()) {
      <app-loading-spinner message="Loading content..." />
    } @else if (item()) {
      <div class="page-content animate-fade-in">
        <div class="page-header">
          <div>
            <a routerLink="/content" class="text-sm text-secondary">&larr; Back to Content Library</a>
            <h1 class="mt-1">{{ item()!.title }}</h1>
          </div>
          <div class="flex gap-2">
            @if (isOpenable()) {
              <a [href]="item()!.url" target="_blank" rel="noopener noreferrer"
                 class="btn btn--primary btn--lg">
                Open &#8599;
              </a>
            }
            @if (auth.isManager()) {
              <a [routerLink]="['/content', contentId, 'edit']" class="btn btn--secondary">Edit</a>
              <button class="btn btn--danger" (click)="onDelete()">Delete</button>
            }
          </div>
        </div>

        @if (deleteError()) {
          <div class="error-banner mb-4">{{ deleteError() }}</div>
        }

        <!-- Content Summary -->
        <div class="content-summary card mb-4">
          <div class="content-summary__row">
            <div class="content-summary__item">
              <span class="text-sm text-secondary">Content Type</span>
              <span class="badge" [class]="getTypeBadgeClass(item()!.contentType)">
                {{ formatContentType(item()!.contentType) }}
              </span>
            </div>
            @if (item()!.featured) {
              <div class="content-summary__item">
                <span class="text-sm text-secondary">Status</span>
                <span class="badge badge--amber">Featured</span>
              </div>
            }
            <div class="content-summary__item">
              <span class="text-sm text-secondary">Date Created</span>
              <span class="font-semibold">{{ formatDate(item()!.dateCreated) }}</span>
            </div>
          </div>
        </div>

        <!-- Details Grid -->
        <div class="details-grid">
          <div class="card">
            <h3 class="section-title">Description</h3>
            <p class="description-text">{{ item()!.description }}</p>

            @if (item()!.url) {
              <div class="mt-3">
                <span class="detail-label">URL</span>
                <a [href]="item()!.url" target="_blank" rel="noopener noreferrer"
                   class="url-link mt-1">
                  {{ item()!.url }} &#8599;
                </a>
              </div>
            }
          </div>

          <div class="card">
            <h3 class="section-title">Tags</h3>
            <div class="detail-list">
              <div class="detail-item">
                <span class="detail-label">Type</span>
                <span>{{ item()!.tags.type || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Audience</span>
                <span>{{ item()!.tags.audience || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Use Case</span>
                <span>{{ item()!.tags.useCase || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Industry</span>
                <span>{{ item()!.tags.industry || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Product</span>
                <span>{{ item()!.tags.product || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Sales Stage</span>
                <span>{{ item()!.tags.salesStage || '-' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    } @else {
      <div class="page-content">
        <div class="empty-state">
          <div class="empty-state__icon">&#128196;</div>
          <div class="empty-state__title">Content not found</div>
          <div class="empty-state__description">
            This resource may have been removed or the link is invalid.
          </div>
          <a routerLink="/content" class="btn btn--secondary mt-3">Back to Content Library</a>
        </div>
      </div>
    }
  `,
  styles: [`
    .content-summary__row {
      display: flex;
      gap: 40px;
    }

    .content-summary__item {
      display: flex;
      flex-direction: column;
      gap: 6px;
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

    .description-text {
      font-size: 14px;
      color: var(--text-primary);
      line-height: 1.6;
      white-space: pre-wrap;
    }

    .url-link {
      display: inline-block;
      font-size: 13px;
      word-break: break-all;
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
  `]
})
export class ContentDetailComponent implements OnInit {
  item = signal<ContentItem | null>(null);
  loading = signal(true);
  deleteError = signal('');

  contentId = '';

  constructor(
    private route: ActivatedRoute,
    private contentService: ContentService,
    public auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.contentId = this.route.snapshot.paramMap.get('contentId') ?? '';
    this.loadContent();
  }

  loadContent(): void {
    this.loading.set(true);
    this.contentService.get(this.contentId).subscribe({
      next: (item) => { this.item.set(item); this.loading.set(false); },
      error: () => { this.item.set(null); this.loading.set(false); }
    });
  }

  isOpenable(): boolean {
    const ct = this.item()?.contentType;
    return ct === ContentType.EXTERNAL_LINK || ct === ContentType.PDF;
  }

  onDelete(): void {
    if (!confirm('Are you sure you want to delete this content?')) return;
    this.deleteError.set('');
    this.contentService.delete(this.contentId).subscribe({
      next: () => this.router.navigate(['/content']),
      error: (err) => {
        this.deleteError.set(err.error?.error || 'Failed to delete content.');
      }
    });
  }

  formatDate(date: string): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  formatContentType(type: ContentType): string {
    switch (type) {
      case ContentType.PDF: return 'PDF';
      case ContentType.SLIDE_DECK: return 'Slide Deck';
      case ContentType.EXTERNAL_LINK: return 'External Link';
      default: return type;
    }
  }

  getTypeBadgeClass(type: ContentType): string {
    switch (type) {
      case ContentType.PDF: return 'badge badge--red';
      case ContentType.SLIDE_DECK: return 'badge badge--purple';
      case ContentType.EXTERNAL_LINK: return 'badge badge--blue';
      default: return 'badge badge--muted';
    }
  }
}
