import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private baseUrl = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
    });
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
    });
  }

  private getToken(): string | null {
    const user = localStorage.getItem('currentUser');
    if (user) {
      const userData = JSON.parse(user);
      return userData.token || null;
    }
    return null;
  }

  // Auth endpoints
  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/login`, credentials, { headers: this.getHeaders() });
  }

  register(userData: { name: string; email: string; password: string; username: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/register`, userData, { headers: this.getHeaders() });
  }

  logout(): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/logout`, {}, { headers: this.getAuthHeaders() });
  }

  // Pins endpoints
  getPins(params?: { category?: string; search?: string; page?: number; limit?: number }): Observable<any> {
    let url = `${this.baseUrl}/pins`;
    if (params) {
      const queryParams = new URLSearchParams();
      // Use search if provided, otherwise use category
      const searchTerm = params.search || params.category;
      if (searchTerm) queryParams.append('category', searchTerm);
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (queryParams.toString()) {
        url += `?${queryParams.toString()}`;
      }
    }
    console.log('API call to:', url);
    return this.http.get(url, { headers: this.getAuthHeaders() });
  }

  getPin(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/pins/${id}`, { headers: this.getAuthHeaders() });
  }

  createPin(pinData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/pins`, pinData);
  }

  // User endpoints
  getProfile(): Observable<any> {
    return this.http.get(`${this.baseUrl}/users/profile`, { headers: this.getAuthHeaders() });
  }

  getUserPins(userId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/pins/user/${userId}`, { headers: this.getAuthHeaders() });
  }

  // Feed endpoints
  getFeed(): Observable<any> {
    return this.http.get(`${this.baseUrl}/feed`, { headers: this.getAuthHeaders() });
  }

  // Boards endpoints
  getBoards(): Observable<any> {
    return this.http.get(`${this.baseUrl}/boards`, { headers: this.getAuthHeaders() });
  }

  getPublicBoards(): Observable<any> {
    return this.http.get(`${this.baseUrl}/boards/public`);
  }

  createBoard(boardData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/boards`, boardData, { headers: this.getAuthHeaders() });
  }

  // User interactions
  likePin(pinId: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/pins/${pinId}/like`, {}, { headers: this.getAuthHeaders() });
  }

  unlikePin(pinId: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/pins/${pinId}/like`, { headers: this.getAuthHeaders() });
  }

  followUser(userId: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/users/${userId}/follow`, {}, { headers: this.getAuthHeaders() });
  }

  unfollowUser(userId: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/users/${userId}/follow`, { headers: this.getAuthHeaders() });
  }

  // Comments
  getComments(pinId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/comments/pin/${pinId}`, { headers: this.getAuthHeaders() });
  }

  addComment(pinId: string, commentData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/comments`, { pinId, ...commentData }, { headers: this.getAuthHeaders() });
  }
}
