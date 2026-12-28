import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CategoryInfo,
  SparePart,
  SparePartListResponse,
  SparePartPayload,
  SparePartQuery,
} from '../models/spare-part.model';

@Injectable({ providedIn: 'root' })
export class SparePartService {
  private readonly baseUrl = `${environment.apiBaseUrl}/spare-parts`;

  constructor(private http: HttpClient) {}

  list(query: SparePartQuery = {}): Observable<SparePartListResponse> {
    let params = new HttpParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });
    return this.http.get<SparePartListResponse>(this.baseUrl, { params });
  }

  categories(): Observable<{ success: boolean; data: CategoryInfo[] }> {
    return this.http.get<{ success: boolean; data: CategoryInfo[] }>(`${this.baseUrl}/categories`);
  }

  brands(): Observable<{ success: boolean; data: string[] }> {
    return this.http.get<{ success: boolean; data: string[] }>(`${this.baseUrl}/brands`);
  }

  getById(id: string): Observable<{ success: boolean; data: SparePart }> {
    return this.http.get<{ success: boolean; data: SparePart }>(`${this.baseUrl}/${encodeURIComponent(id)}`);
  }

  create(payload: SparePartPayload): Observable<{ success: boolean; message: string; data: SparePart }> {
    return this.http.post<{ success: boolean; message: string; data: SparePart }>(
      this.baseUrl,
      this.buildFormData(payload)
    );
  }

  update(id: string, payload: SparePartPayload): Observable<{ success: boolean; message: string; data: SparePart }> {
    return this.http.put<{ success: boolean; message: string; data: SparePart }>(
      `${this.baseUrl}/${id}`,
      this.buildFormData(payload)
    );
  }

  updateAvailability(id: string, availabilityCount: number): Observable<{ success: boolean; data: SparePart }> {
    return this.http.patch<{ success: boolean; data: SparePart }>(
      `${this.baseUrl}/${id}/availability`,
      { availabilityCount }
    );
  }

  removeImage(id: string, imageId: string): Observable<{ success: boolean; data: SparePart }> {
    return this.http.delete<{ success: boolean; data: SparePart }>(`${this.baseUrl}/${id}/images/${imageId}`);
  }

  delete(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }

  private buildFormData(payload: SparePartPayload): FormData {
    const formData = new FormData();
    formData.append('name', payload.name);
    formData.append('description', payload.description);
    formData.append('applianceCategory', payload.applianceCategory);
    formData.append('compatibleBrand', payload.compatibleBrand || '');
    formData.append('compatibleModel', payload.compatibleModel || '');
    formData.append('condition', payload.condition || '');
    formData.append('availabilityCount', String(payload.availabilityCount));
    (payload.images || []).forEach((file) => formData.append('images', file, file.name));
    return formData;
  }
}
