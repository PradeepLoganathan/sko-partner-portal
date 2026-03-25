import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layouts/main-layout.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { AuthRole } from './core/models/enums';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
      },
      // Partners
      {
        path: 'partners',
        loadComponent: () => import('./features/partners/partner-list/partner-list.component').then(m => m.PartnerListComponent),
        canActivate: [roleGuard(AuthRole.MANAGER, AuthRole.CRO)]
      },
      {
        path: 'partners/new',
        loadComponent: () => import('./features/partners/partner-form/partner-form.component').then(m => m.PartnerFormComponent),
        canActivate: [roleGuard(AuthRole.MANAGER)]
      },
      {
        path: 'partners/:partnerId',
        loadComponent: () => import('./features/partners/partner-detail/partner-detail.component').then(m => m.PartnerDetailComponent)
      },
      {
        path: 'partners/:partnerId/edit',
        loadComponent: () => import('./features/partners/partner-form/partner-form.component').then(m => m.PartnerFormComponent),
        canActivate: [roleGuard(AuthRole.MANAGER)]
      },
      // Deals
      {
        path: 'deals',
        loadComponent: () => import('./features/deals/deal-pipeline/deal-pipeline.component').then(m => m.DealPipelineComponent)
      },
      {
        path: 'deals/register',
        loadComponent: () => import('./features/deals/deal-register/deal-register.component').then(m => m.DealRegisterComponent)
      },
      {
        path: 'deals/:dealId',
        loadComponent: () => import('./features/deals/deal-detail/deal-detail.component').then(m => m.DealDetailComponent)
      },
      // Content
      {
        path: 'content',
        loadComponent: () => import('./features/content/content-library/content-library.component').then(m => m.ContentLibraryComponent)
      },
      {
        path: 'content/new',
        loadComponent: () => import('./features/content/content-form/content-form.component').then(m => m.ContentFormComponent),
        canActivate: [roleGuard(AuthRole.MANAGER)]
      },
      {
        path: 'content/:contentId',
        loadComponent: () => import('./features/content/content-detail/content-detail.component').then(m => m.ContentDetailComponent)
      },
      {
        path: 'content/:contentId/edit',
        loadComponent: () => import('./features/content/content-form/content-form.component').then(m => m.ContentFormComponent),
        canActivate: [roleGuard(AuthRole.MANAGER)]
      },
      // Quick Links
      {
        path: 'quick-links/manage',
        loadComponent: () => import('./features/quick-links/quick-links-manage/quick-links-manage.component').then(m => m.QuickLinksManageComponent),
        canActivate: [roleGuard(AuthRole.MANAGER)]
      },
      // Dashboard
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/partner-dashboard/partner-dashboard.component').then(m => m.PartnerDashboardComponent),
        canActivate: [roleGuard(AuthRole.PARTNER_USER)]
      },
      {
        path: 'dashboard/admin',
        loadComponent: () => import('./features/dashboard/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
        canActivate: [roleGuard(AuthRole.MANAGER, AuthRole.CRO)]
      }
    ]
  },
  { path: '**', redirectTo: '/login' }
];
