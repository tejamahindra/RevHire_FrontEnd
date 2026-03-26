import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VerificationService, EmployerVerificationDetailResponse } from '../../../core/services/verification.service';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';
import { VerificationStatus } from '../../../core/models/verification.model';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-verification-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './verification-dashboard.component.html',
  styleUrls: ['./verification-dashboard.component.css']
})
export class AdminVerificationDashboardComponent implements OnInit {
  private verificationService = inject(VerificationService);
  public authService = inject(AuthService);
  themeService = inject(ThemeService);
  VerificationStatus = VerificationStatus;
  activeTab: 'QUEUE' | 'USERS' | 'HISTORY' = 'QUEUE';
  queue: EmployerVerificationDetailResponse[] = [];
  users: any[] = [];
  filteredUsers: any[] = [];
  searchTerm: string = '';
  history: any[] = [];
  historySearchTerm: string = '';
  isLoading = true;
  selectedEmployer: EmployerVerificationDetailResponse | null = null;
  isProcessing = false;
  ngOnInit() {
    this.loadQueue();
    this.loadUsers();
    this.loadHistory();
  }
  setTab(tab: 'QUEUE' | 'USERS' | 'HISTORY') {
    this.activeTab = tab;
    if (tab === 'QUEUE') this.loadQueue();
    if (tab === 'USERS') this.loadUsers();
    if (tab === 'HISTORY') this.loadHistory();
  }
  refreshDashboard() {
    this.setTab(this.activeTab);
  }
  loadHistory() {
    this.isLoading = true;
    this.verificationService.getHistory().subscribe({
      next: (res) => {
        this.history = res.data || [];
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        Swal.fire('Error', 'Failed to load history', 'error');
      }
    });
  }
  onHistorySearch() {
    if (!this.historySearchTerm || this.historySearchTerm.trim().length < 2) {
      if (this.historySearchTerm.trim().length === 0) this.loadHistory();
      return;
    }
    this.isLoading = true;
    this.verificationService.searchHistory(this.historySearchTerm).subscribe({
      next: (res) => {
        this.history = res.data || [];
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        Swal.fire('Error', 'Search failed', 'error');
      }
    });
  }
  loadQueue() {
    this.isLoading = true;
    this.verificationService.getAdminQueue().subscribe({
      next: (res) => {
        this.queue = res.data || [];
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        Swal.fire('Error', 'Failed to load verification queue', 'error');
      }
    });
  }
  loadUsers() {
    this.isLoading = true;
    this.verificationService.getAllUsers().subscribe({
      next: (res) => {
        this.users = (res.data || []).filter(u => u.role === 'ADMIN');
        this.filterUsers();
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        Swal.fire('Error', 'Failed to load users', 'error');
      }
    });
  }
  filterUsers() {
    if (!this.searchTerm) {
      this.filteredUsers = [...this.users];
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredUsers = this.users.filter(u => 
        u.name?.toLowerCase().includes(term) || 
        u.email?.toLowerCase().includes(term) ||
        u.role?.toLowerCase().includes(term)
      );
    }
  }
  promoteToAdmin(user: any) {
    Swal.fire({
      title: 'Promote to Admin?',
      text: `Are you sure you want to grant Admin access to ${user.name}? This cannot be undone easily.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Promote',
      confirmButtonColor: '#0d6efd'
    }).then((result) => {
      if (result.isConfirmed) {
        this.isProcessing = true;
        this.verificationService.promoteToAdmin(user.id).subscribe({
          next: () => {
            this.isProcessing = false;
            user.role = 'ADMIN';
            Swal.fire('Success', `${user.name} is now an Admin`, 'success');
          },
          error: (err) => {
            this.isProcessing = false;
            Swal.fire('Error', err.error?.message || 'Promotion failed', 'error');
          }
        });
      }
    });
  }
  removeAdminAccess(user: any) {
    Swal.fire({
      title: 'Remove Admin Access?',
      text: `Are you sure you want to revoke Admin rights for ${user.name}? They will be demoted to a regular User.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Remove Access',
      confirmButtonColor: '#dc3545'
    }).then((result) => {
      if (result.isConfirmed) {
        this.isProcessing = true;
        this.verificationService.removeAdminAccess(user.id).subscribe({
          next: () => {
            this.isProcessing = false;
            user.role = 'JOB_SEEKER';
            Swal.fire('Revoked', `Administrative access removed for ${user.name}`, 'success');
            this.loadUsers();
          },
          error: (err) => {
            this.isProcessing = false;
            Swal.fire('Error', err.error?.message || 'Failed to remove access', 'error');
          }
        });
      }
    });
  }
  onAddAdmin() {
    Swal.fire({
      title: 'Create New Admin',
      html: `
        <div class="text-start">
          <label class="form-label small fw-medium">Full Name <span class="text-danger">*</span></label>
          <input type="text" id="admin-name" class="swal2-input" placeholder="Enter name">
          <label class="form-label small fw-medium mt-3">Email Address <span class="text-danger">*</span></label>
          <input type="email" id="admin-email" class="swal2-input" placeholder="admin@example.com">
          <label class="form-label small fw-medium mt-3">Initial Password <span class="text-danger">*</span></label>
          <div class="position-relative">
            <input type="password" id="admin-password" class="swal2-input" placeholder="At least 6 chars" style="margin-top: 0;">
            <div class="mt-2">
              <input type="checkbox" id="show-password-chk" onchange="document.getElementById('admin-password').type = this.checked ? 'text' : 'password'">
              <label for="show-password-chk" class="small ms-1">Show Password</label>
            </div>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Create Account',
      showLoaderOnConfirm: true,
      preConfirm: () => {
        const name = (document.getElementById('admin-name') as HTMLInputElement).value;
        const email = (document.getElementById('admin-email') as HTMLInputElement).value;
        const password = (document.getElementById('admin-password') as HTMLInputElement).value;
        if (!name || !email || !password) {
          Swal.showValidationMessage('All fields are required');
          return false;
        }
        if (password.length < 6) {
          Swal.showValidationMessage('Password must be at least 6 characters');
          return false;
        }
        return { name, email, password };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.isProcessing = true;
        this.verificationService.createAdmin(result.value.name, result.value.email, result.value.password).subscribe({
          next: () => {
            this.isProcessing = false;
            this.loadUsers();
            Swal.fire('Success', `Administrative account created for ${result.value.name}`, 'success');
          },
          error: (err) => {
            this.isProcessing = false;
            Swal.fire('Error', err.error?.message || 'Failed to create admin', 'error');
          }
        });
      }
    });
  }
  startReview(employer: EmployerVerificationDetailResponse) {
    const adminId = this.authService.getUserId();
    if (!adminId) return;
    if (employer.verificationStatus === VerificationStatus.IN_REVIEW) {
      this.selectedEmployer = employer;
      return;
    }
    this.isProcessing = true;
    this.verificationService.startReview(adminId, employer.employerId).subscribe({
      next: () => {
        this.isProcessing = false;
        this.selectedEmployer = employer;
        this.loadQueue();
        Swal.fire({
          icon: 'info',
          title: 'Review Started',
          text: `You are now reviewing ${employer.companyName}. The request is locked for other admins.`,
          timer: 2000,
          showConfirmButton: false
        });
      },
      error: (err) => {
        this.isProcessing = false;
        Swal.fire('Error', err.error?.message || 'Could not start review', 'error');
      }
    });
  }
  completeReview(status: VerificationStatus) {
    if (!this.selectedEmployer) return;
    const adminId = this.authService.getUserId();
    if (!adminId) return;
    const isApprove = status === VerificationStatus.VERIFIED;
    const isCertify = status === VerificationStatus.CERTIFIED;
    const isReject = status === VerificationStatus.REJECTED;
    let title = 'Process Verification';
    let text = 'Are you sure you want to proceed?';
    if (isApprove) { title = 'Approve Employer?'; text = 'This will grant the standard verification badge.'; }
    if (isCertify) { title = 'Certify Employer?'; text = 'This will grant the premium Certified badge and mark the profile as certified.'; }
    if (isReject) { title = 'Reject Employer?'; text = 'This will notify the employer to re-upload documents.'; }
    Swal.fire({
      title,
      text,
      icon: isReject ? 'warning' : 'success',
      showCancelButton: true,
      confirmButtonText: isReject ? 'Yes, Reject' : (isCertify ? 'Yes, Certify' : 'Yes, Approve'),
      confirmButtonColor: isReject ? '#dc3545' : (isCertify ? '#0d6efd' : '#28a745')
    }).then((result) => {
      if (result.isConfirmed) {
        this.isProcessing = true;
        this.verificationService.completeReview(adminId, this.selectedEmployer!.employerId, status).subscribe({
          next: () => {
            this.isProcessing = false;
            this.selectedEmployer = null;
            this.loadQueue();
            Swal.fire('Success', `Employer ${status.toLowerCase().replace('_', ' ')} successfully`, 'success');
          },
          error: (err) => {
            this.isProcessing = false;
            Swal.fire('Error', err.error?.message || 'Failed to complete review', 'error');
          }
        });
      }
    });
  }
  closeReview() {
    this.selectedEmployer = null;
  }
  getStatusBadgeClass(status: VerificationStatus) {
    switch (status) {
      case VerificationStatus.PENDING: return 'bg-warning text-dark';
      case VerificationStatus.IN_REVIEW: return 'bg-info text-dark';
      case VerificationStatus.VERIFIED: return 'bg-success';
      case VerificationStatus.CERTIFIED: return 'bg-primary';
      case VerificationStatus.REJECTED: return 'bg-danger';
      default: return 'bg-secondary';
    }
  }
  getStatusText(status: VerificationStatus) {
    return status.replace('_', ' ');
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
