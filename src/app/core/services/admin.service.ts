import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, tap, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AdminLogin, AdminScanFilters, AdminScanPage, AdminStats, Visitor } from '../models/admin';

const TOKEN_KEY = 'safesurf_admin_token';
const EXPIRES_KEY = 'safesurf_admin_expires';

// old scans saved before IP tracking have no IP, backend calls them "unknown"
export const UNKNOWN_IP = 'unknown';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private api = `${environment.apiUrl}/admin`;

  loggedIn = signal(this.hasValidToken());

  login(username: string, password: string): Observable<AdminLogin> {
    return this.http.post<AdminLogin>(`${this.api}/login`, { username, password }).pipe(
      tap(res => {
        localStorage.setItem(TOKEN_KEY, res.token);
        localStorage.setItem(EXPIRES_KEY, res.expires_at);
        this.loggedIn.set(true);
      }),
      catchError(err => this.handleError(err)),
    );
  }

  logout() {
    // tell the server too, but don't wait for it
    if (this.token()) {
      this.http.post(`${this.api}/logout`, {}, { headers: this.headers() }).subscribe({ error: () => {} });
    }
    this.clearToken();
    this.router.navigate(['/admin/login']);
  }

  getStats(): Observable<AdminStats> {
    return this.http
      .get<AdminStats>(`${this.api}/stats`, { headers: this.headers() })
      .pipe(catchError(err => this.handleError(err)));
  }

  getVisitors(): Observable<Visitor[]> {
    return this.http
      .get<Visitor[]>(`${this.api}/visitors`, { headers: this.headers() })
      .pipe(catchError(err => this.handleError(err)));
  }

  getScans(filters: AdminScanFilters): Observable<AdminScanPage> {
    let params = new HttpParams().set('limit', filters.limit).set('offset', filters.offset);
    if (filters.scanType) params = params.set('scan_type', filters.scanType);
    if (filters.verdict) params = params.set('verdict', filters.verdict);
    if (filters.ip) params = params.set('ip', filters.ip);
    if (filters.search) params = params.set('search', filters.search);

    return this.http
      .get<AdminScanPage>(`${this.api}/scans`, { headers: this.headers(), params })
      .pipe(catchError(err => this.handleError(err)));
  }

  deleteScan(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.api}/scans/${id}`, { headers: this.headers() })
      .pipe(catchError(err => this.handleError(err)));
  }

  deleteVisitor(ip: string): Observable<void> {
    return this.http
      .delete<void>(`${this.api}/visitors/${encodeURIComponent(ip)}`, { headers: this.headers() })
      .pipe(catchError(err => this.handleError(err)));
  }

  private token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private hasValidToken(): boolean {
    const expires = localStorage.getItem(EXPIRES_KEY);
    return !!this.token() && !!expires && new Date(expires) > new Date();
  }

  private clearToken() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EXPIRES_KEY);
    this.loggedIn.set(false);
  }

  private headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.token() ?? ''}` });
  }

  private handleError(err: HttpErrorResponse) {
    let message = 'Something went wrong. Please try again.';

    if (err.status === 0) {
      message = 'Cannot reach the server. Make sure the backend is running on port 8000.';
    } else if (err.status === 401) {
      message = err.error?.detail ?? 'Please log in again.';
      // token expired or server restarted, send the admin back to login
      if (this.loggedIn()) {
        this.clearToken();
        this.router.navigate(['/admin/login']);
      }
    } else if (err.status === 404) {
      message = 'Already deleted.';
    } else if (err.status >= 500) {
      message = 'Server error. Check the backend terminal for details.';
    }

    return throwError(() => new Error(message));
  }
}
