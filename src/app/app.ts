import { Component, OnInit, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HealthService, HealthResponse } from './core/services/health.service';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App implements OnInit {

  protected readonly title = signal('PocketIQ');

  private healthService = inject(HealthService);

  protected healthData = signal<HealthResponse | null>(null);
  protected errorMessage = signal('');

  ngOnInit(): void {
    this.healthService.checkHealth().subscribe({
      next: (response) => {
        this.healthData.set(response);
        console.log('Backend response:', response);
      },
      error: (error) => {
        console.error('Backend connection failed:', error);
        this.errorMessage.set('Unable to connect to PocketIQ backend.');
      }
    });
  }
}
