import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ContentItem,
  CreateContentRequest,
  UpdateContentRequest,
  ContentFilters,
  ContentListResponse
} from '../models/content.model';

@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly baseUrl = '/api/content';

  constructor(private http: HttpClient) {}

  /** POST /content */
  create(request: CreateContentRequest): Observable<{ contentId: string }> {
    return this.http.post<{ contentId: string }>(this.baseUrl, request);
  }

  /** GET /content/{contentId} */
  get(contentId: string): Observable<ContentItem> {
    return this.http.get<ContentItem>(`${this.baseUrl}/${contentId}`);
  }

  /** PUT /content/{contentId} */
  update(contentId: string, request: UpdateContentRequest): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${contentId}`, request);
  }

  /** DELETE /content/{contentId} */
  delete(contentId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${contentId}`);
  }

  /** GET /content?type={t}&audience={a}&useCase={u}&industry={i}&product={p}&salesStage={s} */
  list(filters?: ContentFilters): Observable<ContentListResponse> {
    let params = new HttpParams();
    if (filters?.type) params = params.set('type', filters.type);
    if (filters?.audience) params = params.set('audience', filters.audience);
    if (filters?.useCase) params = params.set('useCase', filters.useCase);
    if (filters?.industry) params = params.set('industry', filters.industry);
    if (filters?.product) params = params.set('product', filters.product);
    if (filters?.salesStage) params = params.set('salesStage', filters.salesStage);
    return this.http.get<ContentListResponse>(this.baseUrl, { params });
  }

  /** GET /content/featured */
  featured(): Observable<ContentListResponse> {
    return this.http.get<ContentListResponse>(`${this.baseUrl}/featured`);
  }

  /** GET /content/search?q={query} */
  search(query: string): Observable<ContentListResponse> {
    const params = new HttpParams().set('q', query);
    return this.http.get<ContentListResponse>(`${this.baseUrl}/search`, { params });
  }
}
