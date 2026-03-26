import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SlicePipe } from '@angular/common';
import { ContentService } from '../../../core/services/content.service';
import { AuthService } from '../../../core/services/auth.service';
import { ContentItem, ContentFilters } from '../../../core/models/content.model';
import { ContentType } from '../../../core/models/enums';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-content-library',
  standalone: true,
  imports: [FormsModule, RouterLink, SlicePipe, LoadingSpinnerComponent],
  template: `
    <div class="page-content animate-fade-in">
      <div class="page-header">
        <h1>Content &amp; Resources</h1>
        @if (auth.isManager()) {
          <a routerLink="/content/new" class="btn btn--primary">+ Resource</a>
        }
      </div>

      <!-- Search -->
      <div class="search-bar mb-4">
        <input class="form-input search-input" placeholder="Search content..."
               [(ngModel)]="searchQuery" (keyup.enter)="onSearch()">
        <button class="btn btn--primary" (click)="onSearch()">Search</button>
        @if (searchQuery) {
          <button class="btn btn--ghost" (click)="clearSearch()">Clear</button>
        }
      </div>

      <!-- Filters -->
      <div class="card filter-bar mb-4">
        <div class="filter-row">
          <div class="form-group">
            <label class="form-label">Type</label>
            <select class="form-select" [(ngModel)]="filters.type">
              <option value="">All Types</option>
              <option value="PDF">PDF</option>
              <option value="SLIDE_DECK">Slide Deck</option>
              <option value="EXTERNAL_LINK">External Link</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Audience</label>
            <select class="form-select" [(ngModel)]="filters.audience">
              <option value="">All Audiences</option>
              <option value="Technical">Technical</option>
              <option value="Business">Business</option>
              <option value="Executive">Executive</option>
              <option value="Sales">Sales</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Use Case</label>
            <select class="form-select" [(ngModel)]="filters.useCase">
              <option value="">All Use Cases</option>
              <option value="Migration">Migration</option>
              <option value="Modernization">Modernization</option>
              <option value="Greenfield">Greenfield</option>
              <option value="Integration">Integration</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Industry</label>
            <select class="form-select" [(ngModel)]="filters.industry">
              <option value="">All Industries</option>
              <option value="Finance">Finance</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Retail">Retail</option>
              <option value="Technology">Technology</option>
              <option value="Manufacturing">Manufacturing</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Product</label>
            <select class="form-select" [(ngModel)]="filters.product">
              <option value="">All Products</option>
              <option value="Akka Platform">Akka Platform</option>
              <option value="Akka Serverless">Akka Serverless</option>
              <option value="Akka Cloud">Akka Cloud</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Sales Stage</label>
            <select class="form-select" [(ngModel)]="filters.salesStage">
              <option value="">All Stages</option>
              <option value="Discovery">Discovery</option>
              <option value="Evaluation">Evaluation</option>
              <option value="Proposal">Proposal</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
          <div class="form-group filter-actions">
            <button class="btn btn--primary btn--sm" (click)="applyFilters()">Filter</button>
            <button class="btn btn--ghost btn--sm" (click)="resetFilters()">Reset</button>
          </div>
        </div>
      </div>

      <!-- Featured Section -->
      @if (!isSearchMode() && featuredItems().length > 0) {
        <div class="mb-4">
          <h2 class="section-heading">Featured</h2>
          <div class="card-grid">
            @for (item of featuredItems(); track item.contentId) {
              <div class="content-card card card--interactive" (click)="openContent(item)">
                <div class="content-card__header">
                  <div class="content-card__logo">
                    <svg viewBox="0 0 40 40" width="40" height="40">
                      <rect width="40" height="40" rx="8" fill="var(--color-blue-muted)" />
                      <text x="20" y="25" text-anchor="middle" fill="#fff" font-size="14" font-weight="600">A</text>
                    </svg>
                  </div>
                  <div class="content-card__badges">
                    <span class="badge badge--amber">Featured</span>
                    <span class="badge" [class]="getTypeBadgeClass(item.contentType)">
                      {{ formatContentType(item.contentType) }}
                    </span>
                  </div>
                </div>
                <h3 class="content-card__title">{{ item.title }}</h3>
                <p class="content-card__desc">{{ item.description | slice:0:120 }}{{ item.description.length > 120 ? '...' : '' }}</p>
                <div class="content-card__tags">
                  @if (item.tagType) {
                    <span class="tag">{{ item.tagType }}</span>
                  }
                  @if (item.tagAudience) {
                    <span class="tag">{{ item.tagAudience }}</span>
                  }
                  @if (item.tagProduct) {
                    <span class="tag">{{ item.tagProduct }}</span>
                  }
                </div>
                @if (item.contentType === 'EXTERNAL_LINK') {
                  <span class="content-card__external" title="External link">&#8599;</span>
                }
              </div>
            }
          </div>
        </div>
      }

      <!-- All Content -->
      @if (loading()) {
        <app-loading-spinner message="Loading content..." />
      } @else if (allItems().length === 0) {
        <div class="empty-state">
          <div class="empty-state__icon">&#128218;</div>
          <div class="empty-state__title">No content found</div>
          <div class="empty-state__description">
            {{ isSearchMode() ? 'Try a different search query or adjust your filters.' : 'Content will appear here once resources are added.' }}
          </div>
        </div>
      } @else {
        <div class="mb-4">
          @if (!isSearchMode()) {
            <h2 class="section-heading">All Resources</h2>
          } @else {
            <h2 class="section-heading">Search Results ({{ allItems().length }})</h2>
          }
          <div class="card-grid">
            @for (item of allItems(); track item.contentId) {
              <div class="content-card card card--interactive" (click)="openContent(item)">
                <div class="content-card__header">
                  <div class="content-card__logo">
                    <svg viewBox="0 0 40 40" width="40" height="40">
                      <rect width="40" height="40" rx="8" fill="var(--color-blue-muted)" />
                      <text x="20" y="25" text-anchor="middle" fill="#fff" font-size="14" font-weight="600">A</text>
                    </svg>
                  </div>
                  <div class="content-card__badges">
                    @if (item.featured) {
                      <span class="badge badge--amber">Featured</span>
                    }
                    <span class="badge" [class]="getTypeBadgeClass(item.contentType)">
                      {{ formatContentType(item.contentType) }}
                    </span>
                  </div>
                </div>
                <h3 class="content-card__title">{{ item.title }}</h3>
                <p class="content-card__desc">{{ item.description | slice:0:120 }}{{ item.description.length > 120 ? '...' : '' }}</p>
                <div class="content-card__tags">
                  @if (item.tagType) {
                    <span class="tag">{{ item.tagType }}</span>
                  }
                  @if (item.tagAudience) {
                    <span class="tag">{{ item.tagAudience }}</span>
                  }
                  @if (item.tagProduct) {
                    <span class="tag">{{ item.tagProduct }}</span>
                  }
                </div>
                @if (item.contentType === 'EXTERNAL_LINK') {
                  <span class="content-card__external" title="External link">&#8599;</span>
                }
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .search-bar {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .search-input {
      flex: 1;
      max-width: 480px;
    }

    .filter-bar { padding: 16px 20px; }

    .filter-row {
      display: flex;
      gap: 12px;
      align-items: flex-end;
      flex-wrap: wrap;

      .form-group { flex: 1; min-width: 130px; }
    }

    .filter-actions {
      display: flex;
      gap: 8px;
      flex: 0 !important;
      min-width: auto !important;
      padding-bottom: 2px;
    }

    .section-heading {
      font-size: 16px;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 16px;
    }

    .card-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
      gap: 16px;
    }

    .content-card {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 20px;
    }

    .content-card__header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .content-card__logo {
      flex-shrink: 0;
    }

    .content-card__badges {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      justify-content: flex-end;
    }

    .content-card__title {
      font-size: 15px;
      font-weight: 600;
      color: var(--text-primary);
      line-height: 1.4;
    }

    .content-card__desc {
      font-size: 13px;
      color: var(--text-secondary);
      line-height: 1.5;
      flex: 1;
    }

    .content-card__tags {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      margin-top: auto;
    }

    .tag {
      display: inline-block;
      padding: 2px 8px;
      font-size: 11px;
      font-weight: 500;
      color: var(--text-secondary);
      background: rgba(110, 118, 129, 0.12);
      border-radius: 12px;
    }

    .content-card__external {
      position: absolute;
      top: 16px;
      right: 16px;
      font-size: 16px;
      color: var(--text-muted);
      pointer-events: none;
    }
  `]
})
export class ContentLibraryComponent implements OnInit {
  allItems = signal<ContentItem[]>([]);
  featuredItems = signal<ContentItem[]>([]);
  loading = signal(true);
  searchQuery = '';
  private searchActive = false;

  filters: ContentFilters & { [key: string]: any } = {};

  constructor(
    private contentService: ContentService,
    public auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Reload data every time this route is navigated to
    this.route.url.subscribe(() => {
      this.loadFeatured();
      this.loadContent();
    });
  }

  loadFeatured(): void {
    this.contentService.featured().subscribe({
      next: (res) => this.featuredItems.set(res.items),
      error: () => this.featuredItems.set([])
    });
  }

  loadContent(): void {
    this.loading.set(true);
    this.contentService.list(this.buildFilters()).subscribe({
      next: (res) => {
        this.allItems.set(res.items);
        this.loading.set(false);
      },
      error: () => {
        this.allItems.set([]);
        this.loading.set(false);
      }
    });
  }

  onSearch(): void {
    if (!this.searchQuery.trim()) {
      this.clearSearch();
      return;
    }
    this.searchActive = true;
    this.loading.set(true);
    this.contentService.search(this.searchQuery.trim()).subscribe({
      next: (res) => {
        this.allItems.set(res.items);
        this.loading.set(false);
      },
      error: () => {
        this.allItems.set([]);
        this.loading.set(false);
      }
    });
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.searchActive = false;
    this.loadContent();
  }

  applyFilters(): void {
    this.searchQuery = '';
    this.searchActive = false;
    this.loadContent();
  }

  resetFilters(): void {
    this.filters = {};
    this.searchQuery = '';
    this.searchActive = false;
    this.loadContent();
  }

  isSearchMode(): boolean {
    return this.searchActive;
  }

  openContent(item: ContentItem): void {
    this.router.navigate(['/content', item.contentId]);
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

  private buildFilters(): ContentFilters {
    const f: ContentFilters = {};
    if (this.filters.type) f.type = this.filters.type;
    if (this.filters.audience) f.audience = this.filters.audience;
    if (this.filters.useCase) f.useCase = this.filters.useCase;
    if (this.filters.industry) f.industry = this.filters.industry;
    if (this.filters.product) f.product = this.filters.product;
    if (this.filters.salesStage) f.salesStage = this.filters.salesStage;
    return f;
  }
}
