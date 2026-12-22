import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ScenarioContext, ScenarioSimulationRequest, ScenarioSimulationResponse } from '../models/scenario.model';

@Injectable({ providedIn: 'root' })
export class ScenarioService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/scenarios`;

  getContext(): Observable<ScenarioContext> {
    return this.http.get<ScenarioContext>(`${this.url}/context`);
  }

  simulate(request: ScenarioSimulationRequest): Observable<ScenarioSimulationResponse> {
    return this.http.post<ScenarioSimulationResponse>(`${this.url}/simulate`, request);
  }
}
