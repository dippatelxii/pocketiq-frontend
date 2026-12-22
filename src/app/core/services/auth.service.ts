import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthUser, LoginRequest, RegisterRequest } from '../models/auth.models';

interface Session { user: AuthUser; accessToken: string; }
const STORAGE_KEY = 'pocketiq.session.v1';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/auth`;
  private readonly session = signal<Session | null>(this.restoreSession());

  readonly user = computed(() => this.session()?.user ?? null);
  readonly authorization = computed(() => {
    const token = this.session()?.accessToken;
    return token ? `Bearer ${token}` : null;
  });

  login(request: LoginRequest): Observable<AuthUser> {
    return this.http.post<AuthUser>(`${this.url}/login`, request).pipe(tap((user) => this.start(user)));
  }

  register(request: RegisterRequest): Observable<AuthUser> {
    return this.http.post<AuthUser>(`${this.url}/register`, request).pipe(tap((user) => this.start(user)));
  }

  logout(): void {
    this.session.set(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  private start(user: AuthUser): void {
    const session: Session = { user, accessToken: user.accessToken };
    this.session.set(session);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }

  private restoreSession(): Session | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw) as Session;
      if (!session?.user?.userId || !session.accessToken || tokenExpired(session.accessToken)) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return session;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }
}

function tokenExpired(token: string): boolean {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const claims = JSON.parse(atob(payload)) as { exp?: number };
    return !claims.exp || claims.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}
