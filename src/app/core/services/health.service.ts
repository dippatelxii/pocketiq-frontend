import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

export interface HealthResponse {
  application: string;
  status: string;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class HealthService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/health`;

  checkHealth(): Observable<HealthResponse> {
    return this.http.get<HealthResponse>(this.apiUrl);
  }
}
