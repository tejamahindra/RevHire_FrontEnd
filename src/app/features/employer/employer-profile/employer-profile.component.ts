import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProfileService } from '../../../core/services/profile.service';
import { UserProfileInfo } from '../../../core/models/profile.model';
import { ThemeService } from '../../../core/services/theme.service';
import { AuthService } from '../../../core/services/auth.service';
import { VerificationService, EmployerVerificationDetailResponse, DocumentUploadRequest } from '../../../core/services/verification.service';
import { VerificationStatus, DocumentType } from '../../../core/models/verification.model';
import Swal from 'sweetalert2';
@Component({
    selector: 'app-employer-profile',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './employer-profile.component.html',
    styles: [`
        .bg-gold {
            background: linear-gradient(135deg, #FFD700, #FFA500);
            color: #000 !important;
        }
        .truncate {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
    `]
})
export class EmployerProfileComponent implements OnInit {
    profile: UserProfileInfo | null = null;
    isLoading = true;
    isEditing = false;
    editData: Partial<UserProfileInfo> = {};
    profilePhotoUrl = '';
    private profileService = inject(ProfileService);
    public authService = inject(AuthService);
    private verificationService = inject(VerificationService);
    themeService = inject(ThemeService);
    VerificationStatus = VerificationStatus;
    DocumentType = DocumentType;
    verificationDetail: EmployerVerificationDetailResponse | null = null;
    isUploadingDocs = false;
    selectedFiles: { type: DocumentType, file: File, preview?: string }[] = [];
    docTypes = Object.values(DocumentType);
    ngOnInit() {
        this.loadProfile();
    }
    loadProfile() {
        this.isLoading = true;
        this.profileService.getCurrentProfile().subscribe({
            next: (res) => {
                this.profile = (res as any).data || null;
                if (this.profile) {
                    this.editData = { ...this.profile };
                    this.authService.syncCurrentUserProfile({
                        name: this.profile.name,
                        email: this.profile.email
                    });
                    this.profilePhotoUrl = this.profile.profileImage || localStorage.getItem(`profile_photo_${this.profile.id}`) || '';
                }
                this.isLoading = false;
            },
            error: () => {
                this.isLoading = false;
            }
        });
        const userId = this.authService.getUserId();
        if (userId) {
            this.loadVerificationStatus();
        }
    }
    loadVerificationStatus() {
        const userId = this.authService.getUserId();
        if (!userId) return;
        this.verificationService.getVerificationStatus(userId).subscribe({
            next: (res) => {
                this.verificationDetail = res.data || null;
            },
            error: (err) => {
                console.error('Error loading verification status', err);
            }
        });
    }
    toggleEdit() {
        this.isEditing = !this.isEditing;
        if (!this.isEditing && this.profile) {
            this.editData = { ...this.profile };
        }
    }
    saveProfile() {
        if (this.profile) {
            const payload = this.buildPayload();
            this.profileService.updateMyProfile(payload).subscribe({
                next: () => {
                    this.isEditing = false;
                    this.loadProfile();
                    Swal.fire({ icon: 'success', title: 'Saved', text: 'Profile updated successfully', timer: 1500, showConfirmButton: false });
                },
                error: (err) => {
                    Swal.fire('Error', err.error?.message || 'Failed to update profile', 'error');
                }
            });
        }
    }
    private buildPayload(): Partial<UserProfileInfo> {
        const source = this.editData || {};
        const payload: Partial<UserProfileInfo> = {};
        Object.entries(source).forEach(([key, value]) => {
            if (value !== undefined) {
                (payload as any)[key] = typeof value === 'string' ? value.trim() : value;
            }
        });
        return payload;
    }
    onPhotoSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        if (!file || !this.profile) return;
        if (file.size > 2 * 1024 * 1024) {
            Swal.fire('File Too Large', 'Maximum photo size is 2MB', 'warning');
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            this.profilePhotoUrl = reader.result as string;
            this.editData.profileImage = this.profilePhotoUrl; 
            localStorage.setItem(`profile_photo_${this.profile!.id}`, this.profilePhotoUrl);
            Swal.fire({ icon: 'success', title: 'Photo Saved!', text: 'Your photo will now appear on job listings.', timer: 1400, showConfirmButton: false });
        };
        reader.readAsDataURL(file);
    }
    changePassword() {
        if (!this.profile) return;
        const userId = this.profile.id;
        this.profileService.getUserById(userId).subscribe({
            next: (res: any) => {
                const securityQuestion = res.data?.securityQuestion;
                Swal.fire({
                    title: 'Change Password',
                    html: `
            <div class="text-start">
              <label class="form-label small fw-medium">Old Password <span class="text-danger">*</span></label>
              <input type="password" id="old-pwd" class="form-control mb-3">
              ${securityQuestion ? `
              <div class="alert alert-info py-2 px-3 mb-2" role="alert" style="font-size: 0.82rem;">
                <strong>Security Question:</strong> ${securityQuestion}
              </div>
              <label class="form-label small fw-medium">Your Security Answer <span class="text-danger">*</span></label>
              <input type="text" id="security-ans" class="form-control mb-3" placeholder="Your registered answer">
              ` : ''}
              <label class="form-label small fw-medium">New Password <span class="text-danger">*</span></label>
              <input type="password" id="new-pwd" class="form-control mb-3">
              <label class="form-label small fw-medium">Confirm New Password <span class="text-danger">*</span></label>
              <input type="password" id="confirm-pwd" class="form-control">
            </div>
          `,
                    showCancelButton: true,
                    confirmButtonText: 'Update Password',
                    showLoaderOnConfirm: true,
                    preConfirm: () => {
                        const oldPwd = (document.getElementById('old-pwd') as HTMLInputElement).value;
                        const newPwd = (document.getElementById('new-pwd') as HTMLInputElement).value;
                        const confirmPwd = (document.getElementById('confirm-pwd') as HTMLInputElement).value;
                        const securityAnsInput = document.getElementById('security-ans') as HTMLInputElement | null;
                        if (!oldPwd || !newPwd || !confirmPwd) {
                            Swal.showValidationMessage('Please fill all required fields');
                            return false;
                        }
                        if (securityQuestion && securityAnsInput && !securityAnsInput.value.trim()) {
                            Swal.showValidationMessage('Please provide your security question answer');
                            return false;
                        }
                        if (newPwd !== confirmPwd) {
                            Swal.showValidationMessage('New passwords do not match');
                            return false;
                        }
                        if (!/^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/.test(newPwd)) {
                            Swal.showValidationMessage('Password must contain at least 1 capital letter, 1 number, and 1 special character');
                            return false;
                        }
                        return new Promise((resolve) => {
                            this.profileService.changePassword(userId, oldPwd, newPwd).subscribe({
                                next: () => resolve(true),
                                error: (err) => {
                                    Swal.showValidationMessage(`Failed: ${err.error?.message || 'Incorrect current password or security answer'}`);
                                    resolve(null);
                                }
                            });
                        });
                    },
                    allowOutsideClick: () => !Swal.isLoading()
                }).then((result) => {
                    if (result.isConfirmed) {
                        Swal.fire({ icon: 'success', title: 'Done!', text: 'Password changed successfully.', timer: 1500, showConfirmButton: false });
                    }
                });
            },
            error: () => {
                Swal.fire('Error', 'Could not load account details. Please try again.', 'error');
            }
        });
    }
    getDisplayCompanyName(): string {
        return (this.profile?.companyName || this.profile?.name || 'Company').trim();
    }
    getWebsiteUrl(): string | null {
        const raw = (this.profile?.website || '').trim();
        if (!raw) return null;
        if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
        return `https://${raw}`;
    }
    getCompanyLogoUrl(): string {
        if (this.profile?.profileImage) {
            return this.profile.profileImage;
        }
        const website = this.getWebsiteUrl();
        const domain = this.extractDomain(website);
        if (domain) {
            return `https://logo.clearbit.com/${domain}`;
        }
        return this.getFallbackLogoUrl();
    }
    onCompanyLogoError(event: Event) {
        const img = event.target as HTMLImageElement | null;
        if (!img) return;
        const fallback = this.getFallbackLogoUrl();
        if (img.src !== fallback) {
            img.src = fallback;
        }
    }
    private getFallbackLogoUrl(): string {
        return this.buildInitialsLogo(this.getDisplayCompanyName());
    }
    private extractDomain(website: string | null): string | null {
        if (!website) return null;
        try {
            const host = new URL(website).host;
            return host ? host.toLowerCase() : null;
        } catch {
            return null;
        }
    }
    private buildInitialsLogo(name: string): string {
        const clean = (name || 'Company').trim();
        const parts = clean.split(/\s+/).filter(Boolean);
        const initials = (parts.slice(0, 2).map(p => p[0]).join('') || clean.slice(0, 2)).toUpperCase();
        const safe = initials.replace(/[^A-Z0-9]/g, '').slice(0, 2) || 'CO';
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128'><rect width='128' height='128' rx='18' fill='#0F172A'/><text x='50%' y='52%' dominant-baseline='middle' text-anchor='middle' fill='#FFFFFF' font-family='Arial, sans-serif' font-size='48' font-weight='700'>${safe}</text></svg>`;
        return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    }
    getStatusBadgeClass() {
        const status = this.verificationDetail?.verificationStatus;
        switch (status) {
            case VerificationStatus.PENDING: return 'bg-warning text-dark';
            case VerificationStatus.IN_REVIEW: return 'bg-info text-dark';
            case VerificationStatus.VERIFIED: return 'bg-success text-white';
            case VerificationStatus.CERTIFIED: return 'bg-gold text-dark fw-bold border border-warning shadow-sm';
            case VerificationStatus.REJECTED: return 'bg-danger text-white';
            default: return 'bg-secondary text-white';
        }
    }
    getStatusText() {
        return this.verificationDetail?.verificationStatus?.replace('_', ' ') || 'NOT VERIFIED';
    }
    onDocSelected(event: Event, type: DocumentType) {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            Swal.fire('File Too Large', 'Maximum document size is 5MB', 'warning');
            return;
        }
        this.selectedFiles = this.selectedFiles.filter(item => item.type !== type);
        const reader = new FileReader();
        reader.onload = () => {
            this.selectedFiles.push({
                type,
                file,
                preview: reader.result as string
            });
        };
        reader.readAsDataURL(file);
    }
    removeSelectedFile(type: DocumentType) {
        this.selectedFiles = this.selectedFiles.filter(item => item.type !== type);
    }
    submitVerification() {
        if (this.selectedFiles.length === 0) {
            Swal.fire('Error', 'Please upload at least one document', 'error');
            return;
        }
        const employerId = this.authService.getUserId();
        if (!employerId) return;
        this.isUploadingDocs = true;
        const requests: DocumentUploadRequest[] = this.selectedFiles.map(item => ({
            type: item.type,
            documentUrl: item.preview || ''
        }));
        this.verificationService.uploadDocuments(employerId, requests).subscribe({
            next: (res) => {
                this.isUploadingDocs = false;
                this.selectedFiles = [];
                this.loadVerificationStatus();
                Swal.fire('Success', 'Verification documents submitted successfully!', 'success');
            },
            error: (err) => {
                this.isUploadingDocs = false;
                Swal.fire('Error', err.error?.message || 'Failed to submit verification', 'error');
            }
        });
    }
    getDocTypeLabel(type: string): string {
        return type.charAt(0) + type.slice(1).toLowerCase().replace('_', ' ');
    }
    viewDocument(url: string) {
        if (!url) return;
        if (url.startsWith('data:')) {
            try {
                const parts = url.split(',');
                const header = parts[0];
                const content = parts[1];
                const mime = header.split(':')[1].split(';')[0];
                const binary = atob(content);
                const array = new Uint8Array(binary.length);
                for (let i = 0; i < binary.length; i++) {
                    array[i] = binary.charCodeAt(i);
                }
                const blob = new Blob([array], { type: mime });
                const blobUrl = URL.createObjectURL(blob);
                window.open(blobUrl, '_blank');
            } catch (e) {
                console.error('Error opening document', e);
                window.open(url, '_blank');
            }
        } else {
            window.open(url, '_blank');
        }
    }
}
