import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { VerificationStatus, DocumentType } from '../models/verification.model';
export interface DocumentUploadRequest {
  type: DocumentType;
  documentUrl: string;
}
export interface VerificationDocumentResponse {
  id: number;
  documentType: DocumentType;
  documentUrl: string;
  status: VerificationStatus;
  reviewedBy?: string;
  uploadedAt: string;
}
export interface EmployerVerificationDetailResponse {
  employerId: number;
  companyName: string;
  verificationStatus: VerificationStatus;
  documents: VerificationDocumentResponse[];
}
@Injectable({
  providedIn: 'root'
})
export class VerificationService {
  private apiUrl = `${environment.apiUrl}/verification`;
  private adminUrl = `${environment.apiUrl}/admin/verification`;
  constructor(private http: HttpClient) {}
  uploadDocuments(employerId: number, requests: DocumentUploadRequest[]): Observable<ApiResponse<string>> {
    const params = new HttpParams().set('employerId', employerId.toString());
    return this.http.post<ApiResponse<string>>(`${this.apiUrl}/upload`, requests, { params });
  }
  getVerificationStatus(employerId: number): Observable<ApiResponse<EmployerVerificationDetailResponse>> {
    return this.http.get<ApiResponse<EmployerVerificationDetailResponse>>(`${this.apiUrl}/status/${employerId}`);
  }
  getAdminQueue(): Observable<ApiResponse<EmployerVerificationDetailResponse[]>> {
    return this.http.get<ApiResponse<EmployerVerificationDetailResponse[]>>(`${this.adminUrl}/queue`);
  }
  startReview(adminId: number, employerId: number): Observable<ApiResponse<string>> {
    const params = new HttpParams()
      .set('adminId', adminId.toString())
      .set('employerId', employerId.toString());
    return this.http.post<ApiResponse<string>>(`${this.adminUrl}/review/start`, {}, { params });
  }
  completeReview(adminId: number, employerId: number, status: VerificationStatus): Observable<ApiResponse<string>> {
    const params = new HttpParams()
      .set('adminId', adminId.toString())
      .set('employerId', employerId.toString())
      .set('status', status);
    return this.http.post<ApiResponse<string>>(`${this.adminUrl}/review/complete`, {}, { params });
  }
  getAllUsers(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.adminUrl}/users`);
  }
  promoteToAdmin(userId: number): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.adminUrl}/users/${userId}/promote`, {});
  }
  createAdmin(name: string, email: string, password: string): Observable<ApiResponse<any>> {
    const params = new HttpParams()
      .set('name', name)
      .set('email', email)
      .set('password', password);
    return this.http.post<ApiResponse<any>>(`${this.adminUrl}/create-admin`, {}, { params });
  }
  removeAdminAccess(userId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.adminUrl}/users/${userId}/admin-access`);
  }
  getHistory(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.adminUrl}/history`);
  }
  searchHistory(companyName: string): Observable<ApiResponse<any[]>> {
    const params = new HttpParams().set('companyName', companyName);
    return this.http.get<ApiResponse<any[]>>(`${this.adminUrl}/history/search`, { params });
  }
}
