import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
//import { environment } from '../../environments/environment';
import { environment } from '../../../environments/environment';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  email: string;
  userId: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private currentUserSubject = new BehaviorSubject<LoginResponse | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private http: HttpClient) {
    this.checkTokenOnInit();
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
  return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
    tap(response => {
      console.log('✅ Login successful');
      // ✅ MUST store token
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response));
      this.currentUserSubject.next(response);
      this.isAuthenticatedSubject.next(true);
    })
  );
}

register(data: RegisterRequest): Observable<LoginResponse> {
  return this.http.post<LoginResponse>(`${this.apiUrl}/register`, data).pipe(
    tap(response => {
      console.log('✅ Register successful');
      // ✅ MUST store token
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response));
      this.currentUserSubject.next(response);
      this.isAuthenticatedSubject.next(true);
    })
  );
}

  logout(): void {
    localStorage.removeItem('token');
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): LoginResponse | null {
    return this.currentUserSubject.value;
  }

  private checkTokenOnInit() {
    const token = this.getToken();
    const user = localStorage.getItem('user');

    if (token && user) {
      try {
        const userData = JSON.parse(user);
        console.log('✅ Restoring session for:', userData.username);
        this.currentUserSubject.next(userData);
        this.isAuthenticatedSubject.next(true);
      } catch (e) {
        console.error('❌ Failed to restore session');
        this.logout();
      }
    } else {
      console.log('⚠️ No token found - user needs to login');
      this.isAuthenticatedSubject.next(false);
    }
  }
}