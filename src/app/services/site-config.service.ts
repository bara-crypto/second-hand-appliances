import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { CategoryInfo } from '../models/spare-part.model';
import { ContactInfo, DEFAULT_CONTACT } from '../models/contact.model';

export interface PlaceholderImageInfo {
  filename: string;
  text: string;
  url: string;
  displayUrl?: string;
  thumbUrl?: string;
}

export interface SiteConfigResponse {
  success: boolean;
  contact: ContactInfo;
  categories: CategoryInfo[];
  placeholderImage: PlaceholderImageInfo | null;
  placeholderImages: PlaceholderImageInfo[];
}

@Injectable({ providedIn: 'root' })
export class SiteConfigService {
  private readonly baseUrl = `${environment.apiBaseUrl}/config`;
  private placeholderUrl = '';

  constructor(private http: HttpClient) {
    this.getConfig().subscribe();
  }

  getConfig(): Observable<SiteConfigResponse> {
    return this.http.get<SiteConfigResponse>(this.baseUrl).pipe(
      map((result) => {
        this.loadPlaceholderImage(result);
        return result;
      }),
      catchError(() =>
        of({
          success: false,
          contact: DEFAULT_CONTACT,
          categories: [],
          placeholderImage: null,
          placeholderImages: [],
        })
      )
    );
  }

  resolveImage(url?: string): string {
    if (!url) return this.placeholderUrl || environment.fallbackImage;
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
    if (url.startsWith('assets/')) return environment.assetBaseUrl + url.replace(/^assets\//, '');
    if (url.startsWith('/')) return `${environment.apiBaseUrl.replace(/\/api\/?$/, '')}${url}`;
    return environment.assetBaseUrl + url;
  }

  loadPlaceholderImage(result: SiteConfigResponse): void {
    const url = result.placeholderImage?.url || result.placeholderImages?.[0]?.url;
    if (url) this.placeholderUrl = url;
  }
}
