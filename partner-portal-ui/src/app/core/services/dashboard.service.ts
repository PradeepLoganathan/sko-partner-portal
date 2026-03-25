import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PartnerDashboard, AdminDashboard } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly baseUrl = '/api/dashboard';

  constructor(private http: HttpClient) {}

  /** GET /dashboard/partner/{partnerId} */
  getPartnerDashboard(partnerId: string): Observable<PartnerDashboard> {
    return this.http.get<PartnerDashboard>(`${this.baseUrl}/partner/${partnerId}`);
  }

  /** GET /dashboard/admin */
  getAdminDashboard(): Observable<AdminDashboard> {
    return this.http.get<AdminDashboard>(`${this.baseUrl}/admin`);
  }
}
