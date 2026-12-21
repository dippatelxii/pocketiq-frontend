import { Component, OnInit, signal, inject } from '@angular/core';
import { HealthService, HealthResponse } from '../../core/services/health.service';

/** Developer page that shows whether the backend can be reached. */
@Component({
  selector: 'app-health-status',
  templateUrl: './health-status.html',
  styleUrl: './health-status.scss',
})
export class HealthStatus implements OnInit {
  private healthService = inject(HealthService);

  protected healthData = signal<HealthResponse | null>(null);
  protected errorMessage = signal('');

  ngOnInit(): void {
    this.healthService.checkHealth().subscribe({
      next: (response) => this.healthData.set(response),
      error: (error) => {
        console.error('Backend connection failed:', error);
        this.errorMessage.set('Unable to connect to PocketIQ backend.');
      },
    });
  }
}
