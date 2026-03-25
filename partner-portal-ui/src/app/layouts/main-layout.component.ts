import { Component, computed } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { AuthRole } from '../core/models/enums';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles?: AuthRole[];
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar__brand">
        <div class="sidebar__logo">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="6" fill="#1f6feb"/>
            <path d="M8 22L16 8L24 22H8Z" fill="white" opacity="0.9"/>
            <path d="M12 22L16 14L20 22H12Z" fill="white"/>
          </svg>
        </div>
        <div class="sidebar__brand-text">
          <span class="sidebar__title">Partner Portal</span>
          <span class="sidebar__subtitle">Akka Platform</span>
        </div>
      </div>

      <nav class="sidebar__nav">
        @for (item of visibleNav(); track item.route) {
          <a
            class="sidebar__link"
            [routerLink]="item.route"
            routerLinkActive="sidebar__link--active"
            [routerLinkActiveOptions]="{ exact: item.route === '/' }">
            <span class="sidebar__link-icon">{{ item.icon }}</span>
            <span class="sidebar__link-label">{{ item.label }}</span>
          </a>
        }
      </nav>

      <div class="sidebar__footer">
        <div class="sidebar__version">
          <span class="sidebar__version-dot"></span>
          Akka SDK 3.5
        </div>
      </div>
    </aside>

    <!-- Topbar -->
    <header class="topbar">
      <div class="topbar__left">
        <span class="topbar__breadcrumb">{{ currentPageTitle() }}</span>
      </div>
      <div class="topbar__right">
        <span class="badge" [class]="roleBadgeClass()">{{ auth.role() }}</span>
        <span class="topbar__user-name">{{ auth.displayName() }}</span>
        <button class="btn btn--ghost btn--sm" (click)="auth.logout()">Logout</button>
      </div>
    </header>

    <!-- Content -->
    <main class="content">
      <router-outlet />
    </main>
  `,
  styles: [`
    :host {
      display: grid;
      grid-template-columns: var(--sidebar-width) 1fr;
      grid-template-rows: var(--topbar-height) 1fr;
      grid-template-areas:
        "sidebar topbar"
        "sidebar content";
      height: 100vh;
      overflow: hidden;
    }

    /* ── Sidebar ── */
    .sidebar {
      grid-area: sidebar;
      background: var(--bg-secondary);
      border-right: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      overflow-y: auto;
    }

    .sidebar__brand {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 14px 16px;
      border-bottom: 1px solid var(--border-color);
    }

    .sidebar__brand-text {
      display: flex;
      flex-direction: column;
    }

    .sidebar__title {
      font-size: 15px;
      font-weight: 700;
      color: var(--text-primary);
      line-height: 1.2;
    }

    .sidebar__subtitle {
      font-size: 11px;
      color: var(--text-muted);
    }

    .sidebar__nav {
      flex: 1;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .sidebar__link {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 12px;
      border-radius: var(--radius-md);
      color: var(--text-secondary);
      font-size: 13px;
      font-weight: 500;
      text-decoration: none;
      transition: all 0.12s ease;
      border-left: 3px solid transparent;

      &:hover {
        background: var(--bg-card);
        color: var(--text-primary);
        text-decoration: none;
      }

      &--active {
        background: rgba(88, 166, 255, 0.08);
        color: var(--color-blue);
        border-left-color: var(--color-blue);
      }
    }

    .sidebar__link-icon {
      font-size: 16px;
      width: 20px;
      text-align: center;
    }

    .sidebar__footer {
      padding: 12px 16px;
      border-top: 1px solid var(--border-color);
    }

    .sidebar__version {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: var(--text-muted);
    }

    .sidebar__version-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--color-green);
    }

    /* ── Topbar ── */
    .topbar {
      grid-area: topbar;
      background: var(--bg-secondary);
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 20px;
    }

    .topbar__breadcrumb {
      font-size: 13px;
      color: var(--text-secondary);
      font-weight: 500;
    }

    .topbar__right {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .topbar__user-name {
      font-size: 13px;
      font-weight: 500;
      color: var(--text-primary);
    }

    /* ── Content ── */
    .content {
      grid-area: content;
      overflow-y: auto;
      background: var(--bg-primary);
    }
  `]
})
export class MainLayoutComponent {
  private readonly navItems: NavItem[] = [
    { label: 'Home', icon: '\u2302', route: '/' },
    { label: 'Dashboard', icon: '\u2261', route: '/dashboard', roles: [AuthRole.PARTNER_USER] },
    { label: 'Admin Dashboard', icon: '\u2261', route: '/dashboard/admin', roles: [AuthRole.MANAGER, AuthRole.CRO] },
    { label: 'Pipeline', icon: '\u2B21', route: '/deals' },
    { label: 'Content & Resources', icon: '\u2630', route: '/content' },
    { label: 'Partners', icon: '\u2605', route: '/partners', roles: [AuthRole.MANAGER, AuthRole.CRO] },
    { label: 'Quick Links', icon: '\u26A1', route: '/quick-links/manage', roles: [AuthRole.MANAGER] },
  ];

  readonly auth: AuthService;
  private readonly router: Router;

  constructor(auth: AuthService, router: Router) {
    this.auth = auth;
    this.router = router;
  }

  visibleNav = computed(() => {
    const role = this.auth.role();
    return this.navItems.filter(item => {
      if (!item.roles) return true;
      return role !== null && item.roles.includes(role);
    });
  });

  currentPageTitle = computed(() => {
    const url = this.router.url;
    const match = this.navItems.find(item =>
      item.route === '/' ? url === '/' : url.startsWith(item.route)
    );
    return match?.label ?? '';
  });

  roleBadgeClass = computed(() => {
    switch (this.auth.role()) {
      case AuthRole.MANAGER: return 'badge badge--blue';
      case AuthRole.CRO: return 'badge badge--purple';
      case AuthRole.PARTNER_USER: return 'badge badge--green';
      default: return 'badge badge--muted';
    }
  });
}
