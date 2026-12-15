import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Channel, HistoryFilters, HistoryPage, ScanResult } from '../models/scan';

@Injectable({ providedIn: 'root' })
export class ScanService {
  private http = inject(HttpClient);
  private api = environment.apiUrl;

  checkUrl(url: string): Observable<ScanResult> {
    return this.http
      .post<ScanResult>(`${this.api}/check-url`, { url })
      .pipe(catchError(err => this.handleError(err)));
  }

  checkMessage(message: string, channel: Channel): Observable<ScanResult> {
    return this.http
      .post<ScanResult>(`${this.api}/check-message`, { message, channel })
      .pipe(catchError(err => this.handleError(err)));
  }

  getHistory(filters: HistoryFilters): Observable<HistoryPage> {
    let params = new HttpParams().set('limit', filters.limit).set('offset', filters.offset);
    if (filters.scanType) {
      params = params.set('scan_type', filters.scanType);
    }
    if (filters.verdict) {
      params = params.set('verdict', filters.verdict);
    }
    return this.http
      .get<HistoryPage>(`${this.api}/history`, { params })
      .pipe(catchError(err => this.handleError(err)));
  }

  getScan(id: number): Observable<ScanResult> {
    return this.http
      .get<ScanResult>(`${this.api}/history/${id}`)
      .pipe(catchError(err => this.handleError(err)));
  }

  // turn the HttpErrorResponse into one readable line for the UI
  private handleError(err: HttpErrorResponse) {
    let message = 'Something went wrong. Please try again.';

    if (err.status === 0) {
      message = 'Cannot reach the server. Make sure the backend is running on port 8000.';
    } else if (err.status === 404) {
      message = 'This scan was not found. It may have been removed.';
    } else if (err.status === 422) {
      // FastAPI validation errors come as a list in "detail"
      const detail = err.error?.detail;
      if (Array.isArray(detail) && detail.length) {
        message = String(detail[0].msg).replace('Value error, ', '');
      } else {
        message = 'Please check what you entered.';
      }
    } else if (err.status >= 500) {
      message = 'Server error while scanning. Check the backend terminal for details.';
    }

    return throwError(() => new Error(message));
  }
}
