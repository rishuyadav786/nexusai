import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, firstValueFrom, of } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { AppUser } from '../models/models';
import { tokenStorage } from './token-storage';

export interface AuthResult {
  success: boolean;
  error?: string;
}

interface AuthResponse {
  user: AppUser;
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly currentUser = signal<AppUser | null>(null);
  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  /** Resolves once the initial session check (if any) has settled — guards await this before deciding. */
  private readonly readyPromise: Promise<void>;

  constructor() {
    this.readyPromise =
      this.isBrowser && tokenStorage.get()
        ? this.loadCurrentUser() // Resolve the session from the backend rather than trusting a cached user blob.
        : Promise.resolve();
  }

  whenReady(): Promise<void> {
    return this.readyPromise;
  }

  async login(email: string, password: string): Promise<AuthResult> {
    try {
      const response = await firstValueFrom(
        this.http.post<AuthResponse>(`${API_BASE_URL}/auth/login`, { email, password }),
      );
      this.applySession(response);
      return { success: true };
    } catch (err) {
      return { success: false, error: this.extractError(err, 'Invalid email or password.') };
    }
  }

  async signup(name: string, email: string, password: string): Promise<AuthResult> {
    try {
      const response = await firstValueFrom(
        this.http.post<AuthResponse>(`${API_BASE_URL}/auth/signup`, { name, email, password }),
      );
      this.applySession(response);
      return { success: true };
    } catch (err) {
      return { success: false, error: this.extractError(err, 'Unable to create your account.') };
    }
  }

  async forgotPassword(email: string): Promise<AuthResult> {
    try {
      await firstValueFrom(this.http.post(`${API_BASE_URL}/auth/forgot-password`, { email }));
      return { success: true };
    } catch (err) {
      return { success: false, error: this.extractError(err, 'Unable to process that request.') };
    }
  }

  logout(): void {
    this.currentUser.set(null);
    tokenStorage.clear();
  }

  private async loadCurrentUser(): Promise<void> {
    try {
      const response = await firstValueFrom(
        this.http.get<{ user: AppUser }>(`${API_BASE_URL}/auth/me`).pipe(catchError(() => of(null))),
      );
      if (response) {
        this.currentUser.set(response.user);
      } else {
        tokenStorage.clear();
      }
    } catch {
      tokenStorage.clear();
    }
  }

  private applySession(response: AuthResponse): void {
    tokenStorage.set(response.token);
    this.currentUser.set(response.user);
  }

  private extractError(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      const body = err.error as { error?: string } | undefined;
      return body?.error ?? fallback;
    }
    return fallback;
  }
}
