import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ScenarioContext, ScenarioSimulationRequest, ScenarioSimulationResponse, ScenarioComparison } from '../models/scenario.model';

@Injectable({ providedIn: 'root' })
export class ScenarioService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/scenarios`;

  getContext(): Observable<ScenarioContext> {
    return this.http.get<ScenarioContext>(`${this.url}/context`);
  }

  getComparison(currency: string, month?: string): Observable<ScenarioComparison> {
    const params: Record<string, string> = { currency };
    if (month) params['month'] = month;
    return this.http.get<ScenarioComparison>(`${this.url}/comparison`, { params });
  }

  simulate(request: ScenarioSimulationRequest): Observable<ScenarioSimulationResponse> {
    return this.http.post<ScenarioSimulationResponse>(`${this.url}/simulate`, request);
  }
}
