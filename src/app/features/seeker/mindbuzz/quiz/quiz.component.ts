import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MindBuzzService } from '../../../../core/services/mindbuzz.service';
import { FormsModule } from '@angular/forms';
@Component({
    selector: 'app-quiz',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './quiz.component.html',
    styleUrls: ['./quiz.component.css']
})
export class QuizComponent implements OnInit, OnDestroy {
    techId: number = 0;
    techName: string = '';
    questions: any[] = [];
    currentIndex: number = 0;
    answers: { [key: number]: string } = {};
    quizFinished: boolean = false;
    finalScore: number = 0;
    correctCount: number = 0;
    totalQuestions: number = 0;
    percentage: number = 0;
    passed: boolean = false;
    level: number = 1;
    submitting: boolean = false;
    submitError: string = '';
    @ViewChild('videoElement') videoElement!: ElementRef;
    stream: MediaStream | null = null;
    cameraActive: boolean = false;
    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private mindBuzzService: MindBuzzService
    ) { }
    ngOnInit(): void {
        this.techId = Number(this.route.snapshot.paramMap.get('techId'));
        this.level = Number(this.route.snapshot.queryParamMap.get('level')) || 1;
        this.loadQuestions();
        this.initCamera();
    }
    ngOnDestroy(): void {
        this.stopCamera();
    }
    loadQuestions(): void {
        this.mindBuzzService.getQuizQuestions(this.techId, this.level).subscribe({
            next: (res) => {
                if (res.success) {
                    this.questions = res.data;
                }
            },
            error: (err) => console.error('Error loading questions', err)
        });
    }
    initCamera(): void {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia({ video: true })
                .then(stream => {
                    this.stream = stream;
                    if (this.videoElement) {
                        this.videoElement.nativeElement.srcObject = stream;
                    }
                    this.cameraActive = true;
                })
                .catch(err => {
                    console.error('Error accessing camera', err);
                    alert('Camera access is recommended for assessment proctoring.');
                });
        }
    }
    stopCamera(): void {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
        }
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
    isAllAnswered(): boolean {
        return Object.keys(this.answers).length === this.questions.length;
    }
    get answeredCount(): number {
        return Object.keys(this.answers).length;
    }
    submitQuiz(): void {
        this.submitting = true;
        this.submitError = '';
        const submission = {
            technologyId: this.techId,
            level: this.level,
            answers: this.answers
        };
        this.mindBuzzService.submitQuiz(submission).subscribe({
            next: (res) => {
                const payload = res?.data ?? res;
                if (payload && (typeof payload === 'number' || payload.score !== undefined)) {
                    if (typeof payload === 'number') {
                        this.finalScore = payload;
                        this.totalQuestions = this.questions.length;
                        this.correctCount = this.finalScore / 10;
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
                    this.quizFinished = true;
                    this.stopCamera();
                } else {
                    this.submitError = 'Submission failed. Please try again.';
                }
                this.submitting = false;
            },
            error: (err) => {
                console.error('Error submitting quiz', err);
                this.submitError = 'Submission failed. Please try again.';
                this.submitting = false;
            }
        });
    }
    retryQuiz(): void {
        this.answers = {};
        this.currentIndex = 0;
        this.quizFinished = false;
        this.finalScore = 0;
        this.correctCount = 0;
        this.totalQuestions = 0;
        this.percentage = 0;
        this.passed = false;
        this.submitting = false;
        this.submitError = '';
        this.loadQuestions();
        this.initCamera();
    }
    goBack(): void {
        this.router.navigate(['/seeker/mindbuzz']);
    }
}
