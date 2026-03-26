import { Component } from '@angular/core';
import { AuthService, DEMO_PERSONAS, DemoPersona } from '../../core/services/auth.service';
import { AuthRole } from '../../core/models/enums';

@Component({
  selector: 'app-login',
  standalone: true,
  template: `
    <div class="login-page">
      <div class="login-card card card--elevated">
        <div class="login-header">
          <svg width="40" height="40" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="6" fill="#1f6feb"/>
            <path d="M8 22L16 8L24 22H8Z" fill="white" opacity="0.9"/>
            <path d="M12 22L16 14L20 22H12Z" fill="white"/>
          </svg>
          <h1>Partner Portal</h1>
          <p class="text-secondary">Akka Platform</p>
        </div>

        <div class="login-personas">
          <p class="text-sm text-secondary mb-3">Select a demo persona to sign in:</p>
          @for (persona of personas; track persona.username) {
            <button
              class="persona-btn"
              (click)="loginAs(persona)">
              <div class="persona-btn__info">
                <span class="persona-btn__name">{{ persona.displayName }}</span>
                <span class="persona-btn__desc text-sm text-muted">{{ persona.description }}</span>
              </div>
              <span class="badge" [class]="getBadgeClass(persona)">{{ persona.role }}</span>
            </button>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background: var(--bg-primary);
      padding: 24px;
    }

    .login-card {
      width: 100%;
      max-width: 440px;
      padding: 32px;
    }

    .login-header {
      text-align: center;
      margin-bottom: 28px;

      svg { margin-bottom: 12px; }

      h1 {
        font-size: 22px;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 4px;
      }
    }

    .login-personas {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .persona-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      width: 100%;
      padding: 12px 16px;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all 0.15s ease;
      text-align: left;

      &:hover {
        background: var(--bg-card-hover);
        border-color: var(--color-blue);
      }
    }

    .persona-btn__info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .persona-btn__name {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
    }

    .persona-btn__desc {
      font-size: 12px;
    }
  `]
})
export class LoginComponent {
  readonly personas = DEMO_PERSONAS;

  constructor(private auth: AuthService) {}

  loginAs(persona: DemoPersona): void {
    this.auth.loginWithPersona(persona);
  }

  getBadgeClass(persona: DemoPersona): string {
    switch (persona.role) {
      case AuthRole.MANAGER: return 'badge badge--blue';
      case AuthRole.CRO: return 'badge badge--purple';
      case AuthRole.PARTNER_USER: return 'badge badge--green';
      default: return 'badge badge--muted';
    }
  }
}
