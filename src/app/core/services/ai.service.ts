import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
export interface AIChatRequest {
  prompt: string;
}
export interface AIChatResponse {
  response: string;
}
@Injectable({
  providedIn: 'root'
})
export class AiService {
  private apiUrl = `${environment.apiUrl}/ai`;
  constructor(private http: HttpClient) { }
  getAIResponse(prompt: string): Observable<AIChatResponse> {
    return this.http.post<AIChatResponse>(`${this.apiUrl}/chat`, { prompt });
  }
}
