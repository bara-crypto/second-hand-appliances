import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AdminUser, AuthResponse } from '../models/admin.model';

const TOKEN_KEY = 'spa_admin_token';
const ADMIN_KEY = 'spa_admin_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;
  readonly currentAdmin = signal<AdminUser | null>(this.readStoredAdmin());

  constructor(private http: HttpClient) {}

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  get isAuthenticated(): boolean {
    return !!this.token && !!this.currentAdmin();
  }

  login(identifier: string, password: string): Observable<AuthResponse> {
    return this.postAuth(`${this.baseUrl}/login`, { identifier, password });
  }

  me(): Observable<{ success: boolean; admin: AdminUser }> {
    return this.http.get<{ success: boolean; admin: AdminUser }>(`${this.baseUrl}/me`);
  }

  logout(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/logout`, {}).pipe(
      tap({
        next: () => this.clearSession(),
        error: () => this.clearSession(),
      })
    );
  }

  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_KEY);
    this.currentAdmin.set(null);
  }

  private postAuth(url: string, body: unknown): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(url, body).pipe(
      tap((response) => {
        if (response.token && response.admin) {
          localStorage.setItem(TOKEN_KEY, response.token);
          localStorage.setItem(ADMIN_KEY, JSON.stringify(response.admin));
          this.currentAdmin.set(response.admin);
        }
      })
    );
  }

  private readStoredAdmin(): AdminUser | null {
    try {
      const raw = localStorage.getItem(ADMIN_KEY);
      return raw ? (JSON.parse(raw) as AdminUser) : null;
    } catch {
      return null;
    }
  }
}
