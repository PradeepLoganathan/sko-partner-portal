import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthRole } from '../models/enums';

export interface AuthUser {
  username: string;
  displayName: string;
  role: AuthRole;
  partnerId?: string;
  userRole?: string;
  token: string;
}

export interface DemoPersona {
  username: string;
  displayName: string;
  role: AuthRole;
  partnerId?: string;
  userRole?: string;
  description: string;
}

const STORAGE_KEY = 'pp_auth_user';

export const DEMO_PERSONAS: DemoPersona[] = [
  {
    username: 'francis@acme.com',
    displayName: 'Francis',
    role: AuthRole.PARTNER_USER,
    partnerId: 'a6a5ffb9-d29e-4c5d-bcee-d0832d04e187',
    userRole: 'engineer',
    description: 'Partner Engineer at Acme Consulting'
  },
  {
    username: 'krishna@acme.com',
    displayName: 'Krishna Chaitanya',
    role: AuthRole.PARTNER_USER,
    partnerId: 'a6a5ffb9-d29e-4c5d-bcee-d0832d04e187',
    userRole: 'seller',
    description: 'Partner Seller at Acme Consulting'
  },
  {
    username: 'ashley@akka.io',
    displayName: 'Ashley Crow',
    role: AuthRole.MANAGER,
    description: 'Akka Partner Manager'
  },
  {
    username: 'ken@akka.io',
    displayName: 'Ken Hoffman',
    role: AuthRole.CRO,
    description: 'Akka Chief Revenue Officer'
  }
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSignal = signal<AuthUser | null>(this.loadFromStorage());

  readonly user = this.userSignal.asReadonly();
  readonly isLoggedIn = computed(() => !!this.userSignal());
  readonly role = computed(() => this.userSignal()?.role ?? null);
  readonly displayName = computed(() => this.userSignal()?.displayName ?? '');
  readonly partnerId = computed(() => this.userSignal()?.partnerId ?? null);
  readonly token = computed(() => this.userSignal()?.token ?? '');

  readonly isManager = computed(() => this.role() === AuthRole.MANAGER);
  readonly isCro = computed(() => this.role() === AuthRole.CRO);
  readonly isPartnerUser = computed(() => this.role() === AuthRole.PARTNER_USER);
  readonly isAdmin = computed(() => this.isManager() || this.isCro());

  constructor(private router: Router) {}

  loginWithPersona(persona: DemoPersona): void {
    const token = btoa(JSON.stringify({
      sub: persona.username,
      role: persona.role,
      partner_id: persona.partnerId,
      user_role: persona.userRole,
      exp: Date.now() + 86400000
    }));

    const user: AuthUser = {
      username: persona.username,
      displayName: persona.displayName,
      role: persona.role,
      partnerId: persona.partnerId,
      userRole: persona.userRole,
      token
    };

    this.userSignal.set(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    this.router.navigate(['/']);
  }

  logout(): void {
    this.userSignal.set(null);
    localStorage.removeItem(STORAGE_KEY);
    this.router.navigate(['/login']);
  }

  hasRole(...roles: AuthRole[]): boolean {
    const current = this.role();
    return current !== null && roles.includes(current);
  }

  private loadFromStorage(): AuthUser | null {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }
}
