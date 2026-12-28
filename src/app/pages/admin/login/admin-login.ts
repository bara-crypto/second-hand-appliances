import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-login',
  imports: [FormsModule],
  templateUrl: './admin-login.html',
  styleUrl: './admin-login.css',
})
export class AdminLogin implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  identifier = '';
  password = '';
  loading = false;
  error = '';

  ngOnInit(): void {
    if (this.auth.isAuthenticated) {
      this.router.navigate(['/admin/dashboard']);
    }
  }

  login(): void {
    this.error = '';
    if (!this.identifier.trim() || !this.password) {
      this.error = 'Please enter both your email and password.';
      return;
    }
    this.loading = true;
    this.auth.login(this.identifier.trim(), this.password).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/admin/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Login failed. Please try again.';
      },
    });
  }
}
