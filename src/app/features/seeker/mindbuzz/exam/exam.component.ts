import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MindBuzzService } from '../../../../core/services/mindbuzz.service';
import { FormsModule } from '@angular/forms';
@Component({
    selector: 'app-exam',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './exam.component.html',
    styleUrls: ['./exam.component.css']
})
export class ExamComponent implements OnInit, OnDestroy {
    @ViewChild('videoElement') videoElement!: ElementRef;
    techId: number = 0;
    techName: string = '';
    questions: any[] = [];
    currentIndex: number = 0;
    answers: { [key: number]: string } = {};
    examFinished: boolean = false;
    finalScore: number = 0;
    correctCount: number = 0;
    totalQuestions: number = 0;
    percentage: number = 0;
    passed: boolean = false;
    examAttemptId: number = 0;
    submitting: boolean = false;
    submitError: string = '';
    timeLeft: number = 1800;
    timerInterval: any;
    stream: MediaStream | null = null;
    cameraActive: boolean = false;
    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private mindBuzzService: MindBuzzService
    ) { }
    ngOnInit(): void {
        this.techId = Number(this.route.snapshot.paramMap.get('techId'));
        this.startExamSession();
        this.startTimer();
        this.initCamera();
    }
    ngOnDestroy(): void {
        this.stopTimer();
        this.stopCamera();
    }
    startExamSession(): void {
        this.mindBuzzService.startExam(this.techId).subscribe({
            next: (res) => {
                if (res.success) {
                    this.examAttemptId = res.data.id;
                    this.techName = res.data.technologyName;
                    this.loadQuestions();
                }
            },
            error: (err) => console.error('Error starting exam', err)
        });
    }
    loadQuestions(): void {
        this.mindBuzzService.getExamQuestions(this.techId).subscribe({
            next: (res) => {
                if (res.success) {
                    this.questions = res.data;
                }
            },
            error: (err) => console.error('Error loading questions', err)
        });
    }
    initCamera(): void {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(stream => {
                this.stream = stream;
                this.videoElement.nativeElement.srcObject = stream;
                this.cameraActive = true;
            })
            .catch(err => {
                console.error('Error accessing camera', err);
                alert('Camera access is required for proctoring during the exam.');
            });
    }
    stopCamera(): void {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
        }
    }
    startTimer(): void {
        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            if (this.timeLeft <= 0) {
                this.submitExam();
            }
        }, 1000);
    }
    stopTimer(): void {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
    }
    formatTime(seconds: number): string {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }
    selectAnswer(option: string): void {
        const qId = this.questions[this.currentIndex].id;
        this.answers[qId] = option;
    }
    nextQuestion(): void {
        if (this.currentIndex < this.questions.length - 1) {
            this.currentIndex++;
        }
    }
    prevQuestion(): void {
        if (this.currentIndex > 0) {
            this.currentIndex--;
        }
    }
    submitExam(): void {
        this.stopTimer();
        this.submitting = true;
        this.submitError = '';
        const submission = {
            technologyId: this.techId,
            answers: this.answers
        };
        this.mindBuzzService.submitExam(this.examAttemptId, submission).subscribe({
            next: (res) => {
                const payload = res?.data ?? res;
                if (payload && (typeof payload === 'number' || payload.score !== undefined)) {
                    if (typeof payload === 'number') {
                        this.finalScore = payload;
                        this.totalQuestions = this.questions.length;
                        this.correctCount = Math.round(this.finalScore / 20);
                        this.percentage = this.totalQuestions > 0
                            ? (this.correctCount * 100.0) / this.totalQuestions
                            : 0;
                        this.passed = this.percentage >= 70;
                    } else {
                        this.finalScore = payload?.score ?? 0;
                        this.correctCount = payload?.correctCount ?? 0;
                        this.totalQuestions = payload?.totalQuestions ?? this.questions.length;
                        this.percentage = payload?.percentage ?? (this.totalQuestions > 0
                            ? (this.correctCount * 100.0) / this.totalQuestions
                            : 0);
                        this.passed = payload?.passed ?? (this.percentage >= 70);
                    }
                    this.examFinished = true;
                    this.stopCamera();
                } else {
                    this.submitError = 'Submission failed. Please try again.';
                }
                this.submitting = false;
            },
            error: (err) => {
                console.error('Error submitting exam', err);
                this.submitError = 'Submission failed. Please try again.';
                this.submitting = false;
            }
        });
    }
    retryExam(): void {
        this.stopTimer();
        this.stopCamera();
        this.answers = {};
        this.currentIndex = 0;
        this.examFinished = false;
        this.finalScore = 0;
        this.correctCount = 0;
        this.totalQuestions = 0;
        this.percentage = 0;
        this.passed = false;
        this.submitting = false;
        this.submitError = '';
        this.timeLeft = 1800;
        this.startExamSession();
        this.startTimer();
        this.initCamera();
    }
    goBack(): void {
        this.router.navigate(['/seeker/mindbuzz']);
    }
}
