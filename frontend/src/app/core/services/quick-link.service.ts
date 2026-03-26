import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  QuickLink,
  CreateQuickLinkRequest,
  UpdateQuickLinkRequest,
  QuickLinkListResponse
} from '../models/quick-link.model';

@Injectable({ providedIn: 'root' })
export class QuickLinkService {
  private readonly baseUrl = '/api/quick-links';

  constructor(private http: HttpClient) {}

  /** POST /quick-links */
  create(request: CreateQuickLinkRequest): Observable<{ linkId: string }> {
    return this.http.post<{ linkId: string }>(this.baseUrl, request);
  }

  /** PUT /quick-links/{linkId} */
  update(linkId: string, request: UpdateQuickLinkRequest): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${linkId}`, request);
  }

  /** DELETE /quick-links/{linkId} */
  delete(linkId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${linkId}`);
  }

  /** GET /quick-links */
  list(): Observable<QuickLinkListResponse> {
    return this.http.get<QuickLinkListResponse>(this.baseUrl);
  }
}
