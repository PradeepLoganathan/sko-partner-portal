import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="page-content animate-fade-in">
      <div class="page-header">
        <h1>Welcome, {{ auth.displayName() }}</h1>
      </div>

      <!-- Hero Cards -->
      <div class="hero-row">
        <div class="card card--interactive hero-card hero-card--brand">
          <div class="hero-card__badge">
            <svg width="48" height="48" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="6" fill="#1f6feb"/>
              <path d="M8 22L16 8L24 22H8Z" fill="white" opacity="0.9"/>
              <path d="M12 22L16 14L20 22H12Z" fill="white"/>
            </svg>
          </div>
          <h2>Akka SDK Certified</h2>
          <p class="text-secondary">Build reactive, distributed systems with the Akka Platform</p>
        </div>

        <div class="card card--interactive hero-card">
          <h2>Agentic AI Platform</h2>
          <p class="text-secondary mt-2">Systems that build trust and reliability</p>
          <ul class="hero-features mt-3">
            <li>Get to production...simply</li>
            <li>Stay there...safely</li>
            <li>Scale...cost effectively</li>
          </ul>
        </div>
      </div>

      <!-- Quick Action Cards -->
      <div class="action-row mt-4">
        <a routerLink="/content" class="card card--interactive action-card">
          <span class="action-card__icon">&#128218;</span>
          <div>
            <h3>Getting Started with Akka Platform</h3>
            <p class="text-sm text-muted">Learn, build, and deploy with the Akka SDK</p>
          </div>
          <span class="action-card__arrow">&rarr;</span>
        </a>

        <a routerLink="/deals/register" class="card card--interactive action-card">
          <span class="action-card__icon">&#128196;</span>
          <div>
            <h3>Deal Registration Playbook</h3>
            <p class="text-sm text-muted">Everything you need to register and manage opportunities</p>
          </div>
          <span class="action-card__arrow">&rarr;</span>
        </a>

        <a routerLink="/content" class="card card--interactive action-card">
          <span class="action-card__icon">&#127759;</span>
          <div>
            <h3>Akka on the Marketplace</h3>
            <p class="text-sm text-muted">Available on AWS, Azure, and GCP marketplaces</p>
          </div>
          <span class="action-card__arrow">&rarr;</span>
        </a>
      </div>
    </div>
  `,
  styles: [`
    .hero-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .hero-card {
      padding: 28px;

      h2 {
        font-size: 20px;
        font-weight: 700;
        color: var(--text-primary);
      }
    }

    .hero-card--brand {
      background: linear-gradient(135deg, var(--bg-card) 0%, rgba(31, 111, 235, 0.12) 100%);
    }

    .hero-card__badge {
      margin-bottom: 16px;

      svg { width: 48px; height: 48px; }
    }

    .hero-features {
      list-style: none;
      padding: 0;

      li {
        padding: 4px 0;
        font-size: 13px;
        color: var(--text-secondary);

        &::before {
          content: '\\2713 ';
          color: var(--color-green);
          margin-right: 6px;
        }
      }
    }

    .action-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }

    .action-card {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 18px 20px;
      text-decoration: none;

      &:hover { text-decoration: none; }

      h3 {
        font-size: 14px;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 2px;
      }
    }

    .action-card__icon {
      font-size: 28px;
      flex-shrink: 0;
    }

    .action-card__arrow {
      margin-left: auto;
      color: var(--text-muted);
      font-size: 18px;
      flex-shrink: 0;
    }
  `]
})
export class HomeComponent {
  constructor(public auth: AuthService) {}
}
