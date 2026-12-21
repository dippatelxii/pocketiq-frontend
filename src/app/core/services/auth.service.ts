import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthUser, LoginRequest, RegisterRequest } from '../models/auth.models';

interface Session {
  user: AuthUser;
  authorization: string;
}

/**
 * The backend uses HTTP Basic, so every request carries the password. It is therefore kept in memory
 * only, never in browser storage, and refreshing the page signs the student out.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/auth`;
  private readonly session = signal<Session | null>(null);

  readonly user = computed(() => this.session()?.user ?? null);
  readonly authorization = computed(() => this.session()?.authorization ?? null);

  login(request: LoginRequest): Observable<AuthUser> {
    return this.http
      .post<AuthUser>(`${this.url}/login`, request)
      .pipe(tap((user) => this.start(user, request.password)));
  }

  /** The new account is signed in straight away. */
  register(request: RegisterRequest): Observable<AuthUser> {
    return this.http
      .post<AuthUser>(`${this.url}/register`, request)
      .pipe(tap((user) => this.start(user, request.password)));
  }

  logout(): void {
    this.session.set(null);
  }

  private start(user: AuthUser, password: string): void {
    this.session.set({ user, authorization: basicAuth(user.email, password) });
  }
}

/** btoa only accepts Latin-1, so passwords such as "pâté" are converted to UTF-8 bytes first. */
function basicAuth(email: string, password: string): string {
  const bytes = new TextEncoder().encode(`${email}:${password}`);
  return `Basic ${btoa(String.fromCharCode(...bytes))}`;
}
