import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MindBuzzService } from '../../../../core/services/mindbuzz.service';
import { FormsModule } from '@angular/forms';
@Component({
    selector: 'app-coding',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './coding.component.html',
    styleUrls: ['./coding.component.css']
})
export class CodingComponent implements OnInit {
    techId: number = 0;
    problems: any[] = [];
    currentProblemIndex: number = 0;
    answers: { [key: number]: string } = {};
    submissionFinished: boolean = false;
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
    get currentProblem() {
        return this.problems[this.currentProblemIndex];
    }
    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private mindBuzzService: MindBuzzService
    ) { }
    ngOnInit(): void {
        this.techId = Number(this.route.snapshot.paramMap.get('techId'));
        this.level = Number(this.route.snapshot.queryParamMap.get('level')) || 1;
        this.loadProblems();
        this.initCamera();
    }
    ngOnDestroy(): void {
        this.stopCamera();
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
    loadProblems(): void {
        this.mindBuzzService.getCodingProblems(this.techId, this.level).subscribe({
            next: (res) => {
                if (res.success && res.data.length > 0) {
                    this.problems = res.data;
                }
            },
            error: (err) => console.error('Error loading problems', err)
        });
    }
    selectOption(opt: string): void {
        const pId = this.currentProblem.id;
        this.answers[pId] = opt;
    }
    getOptionValue(opt: string): string {
        switch (opt) {
            case 'A': return this.currentProblem.optionA;
            case 'B': return this.currentProblem.optionB;
            case 'C': return this.currentProblem.optionC;
            case 'D': return this.currentProblem.optionD;
            default: return '';
        }
    }
    nextProblem(): void {
        if (this.currentProblemIndex < this.problems.length - 1) {
            this.currentProblemIndex++;
        }
    }
    prevProblem(): void {
        if (this.currentProblemIndex > 0) {
            this.currentProblemIndex--;
        }
    }
    isAllAnswered(): boolean {
        return Object.keys(this.answers).length === this.problems.length;
    }
    get answeredCount(): number {
        return Object.keys(this.answers).length;
    }
    submitAssessment(): void {
        this.submitting = true;
        this.submitError = '';
        const submission = {
            technologyId: this.techId,
            level: this.level,
            answers: this.answers
        };
        this.mindBuzzService.submitCodingAssessment(submission).subscribe({
            next: (res) => {
                const payload = res?.data ?? res;
                if (payload) {
                    this.finalScore = payload.score ?? 0;
                    this.totalQuestions = payload.totalQuestions ?? this.problems.length;
                    this.correctCount = payload.correctCount ?? 0;
                    this.percentage = payload.percentage ?? 0;
                    this.passed = payload.passed ?? false;
                    this.submissionFinished = true;
                    this.stopCamera();
                } else {
                    this.submitError = 'Submission failed. Please try again.';
                }
                this.submitting = false;
            },
            error: (err) => {
                console.error('Error submitting coding assessment', err);
                this.submitError = 'Submission failed. Please try again.';
                this.submitting = false;
            }
        });
    }
    retryAssessment(): void {
        this.answers = {};
        this.currentProblemIndex = 0;
        this.submissionFinished = false;
        this.finalScore = 0;
        this.correctCount = 0;
        this.totalQuestions = 0;
        this.percentage = 0;
        this.passed = false;
        this.submitting = false;
        this.submitError = '';
        this.loadProblems();
        this.initCamera();
    }
    goBack(): void {
        this.router.navigate(['/seeker/mindbuzz']);
    }
}
