import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
export interface Notification {
  id: number;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}
@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/notifications`;
  getUserNotifications(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/${userId}`);
  }
  getUnreadNotifications(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/unread/${userId}`);
  }
  getUnreadCount(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/${userId}/unread-count`);
  }
  createNotification(request: any): Observable<any> {
    return this.http.post(this.apiUrl, request);
  }
  markAsRead(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/read`, {});
  }
  markAsUnread(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/unread`, {});
  }
  markAllAsRead(userId: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/user/${userId}/read-all`, {});
  }
  deleteNotification(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
  clearAllNotifications(userId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/user/${userId}/clear-all`);
  }
}
