
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface HealthResponse {
  application: string;
  status: string;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class HealthService {

  private http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/health';

  checkHealth(): Observable<HealthResponse> {
    return this.http.get<HealthResponse>(this.apiUrl);
  }
}
