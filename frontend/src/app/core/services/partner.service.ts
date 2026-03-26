import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Partner,
  CreatePartnerRequest,
  UpdatePartnerRequest,
  AddUserRequest,
  PartnerFilters,
  PartnerListResponse
} from '../models/partner.model';

@Injectable({ providedIn: 'root' })
export class PartnerService {
  private readonly baseUrl = '/api/partners';

  constructor(private http: HttpClient) {}

  /** POST /partners */
  create(request: CreatePartnerRequest): Observable<{ partnerId: string }> {
    return this.http.post<{ partnerId: string }>(this.baseUrl, request);
  }

  /** GET /partners/{partnerId} */
  get(partnerId: string): Observable<Partner> {
    return this.http.get<Partner>(`${this.baseUrl}/${partnerId}`);
  }

  /** PUT /partners/{partnerId} */
  update(partnerId: string, request: UpdatePartnerRequest): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${partnerId}`, request);
  }

  /** PUT /partners/{partnerId}/compliance-status */
  updateComplianceStatus(partnerId: string, status: string): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${partnerId}/compliance-status`, { status });
  }

  /** PUT /partners/{partnerId}/allbound-status */
  updateAllboundStatus(partnerId: string, status: string): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${partnerId}/allbound-status`, { status });
  }

  /** PUT /partners/{partnerId}/active-status */
  updateActiveStatus(partnerId: string, active: boolean): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${partnerId}/active-status`, { active });
  }

  /** POST /partners/{partnerId}/users */
  addUser(partnerId: string, request: AddUserRequest): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${partnerId}/users`, request);
  }

  /** DELETE /partners/{partnerId}/users/{email} */
  removeUser(partnerId: string, email: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${partnerId}/users/${encodeURIComponent(email)}`);
  }

  /** GET /partners?region={r}&type={t}&compliance={c}&active={a} */
  list(filters?: PartnerFilters): Observable<PartnerListResponse> {
    let params = new HttpParams();
    if (filters?.region) params = params.set('region', filters.region);
    if (filters?.type) params = params.set('type', filters.type);
    if (filters?.compliance) params = params.set('compliance', filters.compliance);
    if (filters?.active !== undefined) params = params.set('active', String(filters.active));
    return this.http.get<PartnerListResponse>(this.baseUrl, { params });
  }
}
