import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MindBuzzService } from '../../../../core/services/mindbuzz.service';
@Component({
    selector: 'app-mindbuzz-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './mindbuzz-dashboard.component.html',
    styleUrls: ['./mindbuzz-dashboard.component.css']
})
export class MindBuzzDashboardComponent implements OnInit {
    technologies: any[] = [];
    userRanking: any = null;
    selectedLevel: number = 1;
    levelProgress: { [key: number]: number } = {};
    quizHistory: any[] = [];
    examHistory: any[] = [];
    codingHistory: any[] = [];
    constructor(private mindBuzzService: MindBuzzService, private router: Router) { }
    ngOnInit(): void {
        this.loadTechnologies();
        this.loadUserRanking();
        this.loadHistory();
        this.loadLevelProgress();
    }
    loadLevelProgress(): void {
        this.mindBuzzService.getLevelProgress().subscribe({
            next: (res) => {
                if (res.success) {
                    this.levelProgress = res.data || {};
                }
            },
            error: (err) => console.error('Error fetching level progress', err)
        });
    }
    isLevelUnlocked(techId: number, level: number): boolean {
        if (level <= 1) return true;
        const reached = this.levelProgress[techId] || 1;
        return reached >= level;
    }
    loadTechnologies(): void {
        this.mindBuzzService.getTechnologies().subscribe({
            next: (res) => {
                if (res.success) {
                    this.technologies = res.data;
                }
            },
            error: (err) => console.error('Error fetching technologies', err)
        });
    }
    loadUserRanking(): void {
        this.mindBuzzService.getMyRanking().subscribe({
            next: (res) => {
                if (res.success) {
                    this.userRanking = res.data;
                }
            },
            error: (err) => console.error('Error fetching ranking', err)
        });
    }
    loadHistory(): void {
        this.mindBuzzService.getQuizHistory().subscribe({
            next: (res) => {
                if (res.success) {
                    this.quizHistory = res.data || [];
                }
            },
            error: (err) => console.error('Error fetching quiz history', err)
        });
        this.mindBuzzService.getExamHistory().subscribe({
            next: (res) => {
                if (res.success) {
                    this.examHistory = res.data || [];
                }
            },
            error: (err) => console.error('Error fetching exam history', err)
        });
        this.mindBuzzService.getCodingHistory().subscribe({
            next: (res) => {
                if (res.success) {
                    this.codingHistory = res.data || [];
                }
            },
            error: (err) => console.error('Error fetching coding history', err)
        });
    }
    selectTech(tech: any): void {
        this.startQuiz(tech);
    }
    startQuiz(tech: any): void {
        this.router.navigate(['/seeker/mindbuzz/quiz', tech.id], { queryParams: { level: this.selectedLevel } });
    }
    startExam(tech: any): void {
        this.router.navigate(['/seeker/mindbuzz/exam', tech.id]);
    }
    isCodingAllowed(tech: any): boolean {
        const name = (tech?.name || '').toLowerCase();
        return name !== 'verbal' && name !== 'aptitude' && name !== 'reasoning';
    }
    startCoding(tech: any): void {
        this.router.navigate(['/seeker/mindbuzz/coding', tech.id], { queryParams: { level: this.selectedLevel } });
    }
}
