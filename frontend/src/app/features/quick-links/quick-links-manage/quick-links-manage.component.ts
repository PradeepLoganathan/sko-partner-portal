import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { QuickLinkService } from '../../../core/services/quick-link.service';
import { QuickLink, CreateQuickLinkRequest } from '../../../core/models/quick-link.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-quick-links-manage',
  standalone: true,
  imports: [FormsModule, LoadingSpinnerComponent],
  template: `
    <div class="page-content animate-fade-in">
      <div class="page-header">
        <h1>Manage Quick Links</h1>
        @if (!showForm()) {
          <button class="btn btn--primary" (click)="openAddForm()">+ Add Link</button>
        }
      </div>

      <!-- Add / Edit Form -->
      @if (showForm()) {
        <div class="card form-card mb-4">
          <h3 class="form-card-title">{{ editingLink() ? 'Edit Link' : 'Add New Link' }}</h3>
          <div class="form-row">
            <div class="form-group flex-1">
              <label class="form-label">Title</label>
              <input class="form-input" placeholder="Link title"
                     [(ngModel)]="formTitle" />
            </div>
            <div class="form-group flex-1">
              <label class="form-label">URL</label>
              <input class="form-input" placeholder="https://..."
                     [(ngModel)]="formUrl" />
            </div>
            <div class="form-group form-group--order">
              <label class="form-label">Order</label>
              <input type="number" class="form-input" placeholder="0"
                     [(ngModel)]="formDisplayOrder" />
            </div>
          </div>
          @if (formError()) {
            <p class="text-red text-sm mt-2">{{ formError() }}</p>
          }
          <div class="form-actions mt-3">
            <button class="btn btn--primary" (click)="saveLink()" [disabled]="saving()">
              {{ saving() ? 'Saving...' : (editingLink() ? 'Update' : 'Create') }}
            </button>
            <button class="btn btn--ghost" (click)="cancelForm()" [disabled]="saving()">Cancel</button>
          </div>
        </div>
      }

      <!-- Table -->
      @if (loading()) {
        <app-loading-spinner message="Loading quick links..." />
      } @else if (error()) {
        <div class="card">
          <p class="text-red">{{ error() }}</p>
        </div>
      } @else if (links().length === 0) {
        <div class="empty-state">
          <div class="empty-state__title">No quick links yet</div>
          <div class="empty-state__description">Add a quick link to get started.</div>
        </div>
      } @else {
        <div class="card p-0">
          <table class="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>URL</th>
                <th>Order</th>
                <th>Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (link of links(); track link.linkId) {
                <tr>
                  <td class="font-medium">{{ link.title }}</td>
                  <td>
                    <a [href]="link.url" target="_blank" rel="noopener noreferrer" class="link-url truncate">{{ link.url }}</a>
                  </td>
                  <td>{{ link.displayOrder }}</td>
                  <td>
                    <span class="badge" [class]="link.active ? 'badge badge--green' : 'badge badge--muted'">
                      {{ link.active ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  <td>
                    <div class="action-buttons">
                      <button class="btn btn--secondary btn--sm" (click)="openEditForm(link)">Edit</button>
                      <button class="btn btn--danger btn--sm" (click)="deleteLink(link.linkId)" [disabled]="deleting()">Delete</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="table-footer text-sm text-muted mt-2">
          {{ links().length }} quick link{{ links().length === 1 ? '' : 's' }}
        </div>
      }
    </div>
  `,
  styles: [`
    .form-card {
      padding: 24px;
    }

    .form-card-title {
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 16px;
    }

    .form-row {
      display: flex;
      gap: 12px;
      align-items: flex-end;
      flex-wrap: wrap;
    }

    .form-group--order {
      max-width: 100px;
    }

    .form-actions {
      display: flex;
      gap: 8px;
    }

    .link-url {
      max-width: 300px;
      display: inline-block;
    }

    .action-buttons {
      display: flex;
      gap: 6px;
    }

    .table-footer {
      padding: 8px 14px;
    }

    @media (max-width: 768px) {
      .form-row {
        flex-direction: column;
      }

      .form-group--order {
        max-width: none;
      }
    }
  `]
})
export class QuickLinksManageComponent implements OnInit {
  links = signal<QuickLink[]>([]);
  loading = signal(true);
  error = signal('');
  showForm = signal(false);
  editingLink = signal<QuickLink | null>(null);
  saving = signal(false);
  deleting = signal(false);
  formError = signal('');

  formTitle = '';
  formUrl = '';
  formDisplayOrder = 0;

  constructor(private quickLinkService: QuickLinkService) {}

  ngOnInit(): void {
    this.loadLinks();
  }

  loadLinks(): void {
    this.loading.set(true);
    this.quickLinkService.list().subscribe({
      next: (res) => {
        this.links.set(res.links);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load quick links.');
        this.loading.set(false);
      }
    });
  }

  openAddForm(): void {
    this.editingLink.set(null);
    this.formTitle = '';
    this.formUrl = '';
    this.formDisplayOrder = 0;
    this.formError.set('');
    this.showForm.set(true);
  }

  openEditForm(link: QuickLink): void {
    this.editingLink.set(link);
    this.formTitle = link.title;
    this.formUrl = link.url;
    this.formDisplayOrder = link.displayOrder;
    this.formError.set('');
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.editingLink.set(null);
    this.formError.set('');
  }

  saveLink(): void {
    if (!this.formTitle.trim() || !this.formUrl.trim()) {
      this.formError.set('Title and URL are required.');
      return;
    }

    this.saving.set(true);
    this.formError.set('');

    const request: CreateQuickLinkRequest = {
      title: this.formTitle.trim(),
      url: this.formUrl.trim(),
      displayOrder: this.formDisplayOrder
    };

    const editing = this.editingLink();

    if (editing) {
      this.quickLinkService.update(editing.linkId, request).subscribe({
        next: () => {
          this.saving.set(false);
          this.showForm.set(false);
          this.editingLink.set(null);
          this.loadLinks();
        },
        error: () => {
          this.formError.set('Failed to update link.');
          this.saving.set(false);
        }
      });
    } else {
      this.quickLinkService.create(request).subscribe({
        next: () => {
          this.saving.set(false);
          this.showForm.set(false);
          this.loadLinks();
        },
        error: () => {
          this.formError.set('Failed to create link.');
          this.saving.set(false);
        }
      });
    }
  }

  deleteLink(linkId: string): void {
    this.deleting.set(true);
    this.quickLinkService.delete(linkId).subscribe({
      next: () => {
        this.deleting.set(false);
        this.loadLinks();
      },
      error: () => {
        this.deleting.set(false);
      }
    });
  }
}
