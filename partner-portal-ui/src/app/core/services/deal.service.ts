import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Deal,
  RegisterDealRequest,
  AdvanceDealRequest,
  CloseDealRequest,
  DealFilters,
  DealListResponse
} from '../models/deal.model';

@Injectable({ providedIn: 'root' })
export class DealService {
  private readonly baseUrl = '/api/deals';

  constructor(private http: HttpClient) {}

  /** POST /deals */
  register(request: RegisterDealRequest): Observable<{ dealId: string }> {
    return this.http.post<{ dealId: string }>(this.baseUrl, request);
  }

  /** GET /deals/{dealId} */
  get(dealId: string): Observable<Deal> {
    return this.http.get<Deal>(`${this.baseUrl}/${dealId}`);
  }

  /** PUT /deals/{dealId}/advance */
  advance(dealId: string, request: AdvanceDealRequest): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${dealId}/advance`, request);
  }

  /** PUT /deals/{dealId}/close */
  close(dealId: string, request: CloseDealRequest): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${dealId}/close`, request);
  }

  /** GET /deals?partnerId={p}&group={g}&stage={s}&startDate={d1}&endDate={d2} */
  list(filters?: DealFilters): Observable<DealListResponse> {
    let params = new HttpParams();
    if (filters?.partnerId) params = params.set('partnerId', filters.partnerId);
    if (filters?.group) params = params.set('group', filters.group);
    if (filters?.stage) params = params.set('stage', filters.stage);
    if (filters?.startDate) params = params.set('startDate', filters.startDate);
    if (filters?.endDate) params = params.set('endDate', filters.endDate);
    return this.http.get<DealListResponse>(this.baseUrl, { params });
  }
}
