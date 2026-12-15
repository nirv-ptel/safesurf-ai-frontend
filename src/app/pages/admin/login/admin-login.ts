import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AdminService } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-login',
  imports: [FormsModule],
  templateUrl: './admin-login.html',
  styleUrl: './admin-login.scss',
})
export class AdminLogin {
  private admin = inject(AdminService);
  private router = inject(Router);

  username = '';
  password = '';
  loading = signal(false);
  error = signal('');

  constructor() {
    if (this.admin.loggedIn()) {
      this.router.navigate(['/admin']);
    }
  }

  submit() {
    if (!this.username.trim() || !this.password) {
      this.error.set('Enter username and password.');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.admin.login(this.username.trim(), this.password).subscribe({
      next: () => this.router.navigate(['/admin']),
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }
}
