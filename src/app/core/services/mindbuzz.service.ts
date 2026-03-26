import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class MindBuzzService {
  private apiUrl = `${environment.apiUrl}/mindbuzz`;
  constructor(private http: HttpClient) { }
  getTechnologies(): Observable<any> {
    return this.http.get(`${this.apiUrl}/technologies`);
  }
  getQuizQuestions(techId: number, level: number = 1): Observable<any> {
    return this.http.get(`${this.apiUrl}/quizzes/${techId}?level=${level}`);
  }
  getExamQuestions(techId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/exams/${techId}`);
  }
  submitQuiz(submission: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/quiz/submit`, submission);
  }
  getCodingProblems(techId: number, level: number = 1): Observable<any> {
    return this.http.get(`${this.apiUrl}/coding/problems/${techId}?level=${level}`);
  }
  submitCoding(submission: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/coding/submit`, submission);
  }
  submitCodingAssessment(submission: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/coding/submit-assessment`, submission);
  }
  getLevelProgress(): Observable<any> {
    return this.http.get(`${this.apiUrl}/level-progress`);
  }
  startExam(techId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/exam/start/${techId}`, {});
  }
  submitExam(attemptId: number, submission: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/exam/submit/${attemptId}`, submission);
  }
  getUserRanking(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/rank/${userId}`);
  }
  getMyRanking(): Observable<any> {
    return this.http.get(`${this.apiUrl}/my-rank`);
  }
  getQuizHistory(): Observable<any> {
    return this.http.get(`${this.apiUrl}/quiz/history`);
  }
  getExamHistory(): Observable<any> {
    return this.http.get(`${this.apiUrl}/exam/history`);
  }
  getCodingHistory(): Observable<any> {
    return this.http.get(`${this.apiUrl}/coding/history`);
  }
  createQuizQuestion(question: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/quiz/create`, question);
  }
  createCodingProblem(problem: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/coding/create`, problem);
  }
}
