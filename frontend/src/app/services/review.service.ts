import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Review, ReviewListResponse } from '../models/review.model';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly baseUrl = `${environment.apiBaseUrl}/reviews`;

  constructor(private http: HttpClient) {}

  getForSparePart(sparePartId: string): Observable<ReviewListResponse> {
    return this.http.get<ReviewListResponse>(`${this.baseUrl}/spare-parts/${sparePartId}`);
  }

  submit(sparePartId: string, data: { customerName: string; rating: number; comment: string }): Observable<{ success: boolean; message: string; data: Review }> {
    return this.http.post<{ success: boolean; message: string; data: Review }>(
      `${this.baseUrl}/spare-parts/${sparePartId}`,
      data
    );
  }

  listAll(status?: string): Observable<{ success: boolean; data: Review[] }> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<{ success: boolean; data: Review[] }>(this.baseUrl, { params });
  }

  moderate(id: string, status: Review['status']): Observable<{ success: boolean; message: string; data: Review }> {
    return this.http.patch<{ success: boolean; message: string; data: Review }>(`${this.baseUrl}/${id}`, { status });
  }

  delete(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}
