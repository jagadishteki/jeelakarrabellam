import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div class="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <h1 class="font-serif text-2xl font-bold text-slate-900">Staff &amp; Maintenance Login</h1>
        <p class="mt-1 text-xs text-slate-500">Authorized consultants and maintenance operators only.</p>

        @if (error()) {
          <div class="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {{ error() }}
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()" class="mt-6 space-y-4">
          <div>
            <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600">Consultant Username</label>
            <input type="text" formControlName="username"
                   class="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none" />
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600">Password</label>
            <input type="password" formControlName="password"
                   class="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none" />
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600">HSP Code (if required)</label>
            <input type="password" formControlName="hsp"
                   class="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none" />
          </div>
          <button type="submit" [disabled]="form.invalid || loading()"
                  class="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60">
            {{ loading() ? 'Signing in...' : 'Sign In to Staff Portal' }}
          </button>
        </form>
      </div>
    </div>
  `
})
export class AdminLoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly admin = inject(AdminService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
    hsp: ['']
  });

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set(null);

    const { username, password, hsp } = this.form.getRawValue();
    this.admin.login(username, password, hsp || undefined).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl('/admin');
      },
      error: err => {
        this.loading.set(false);
        this.error.set(err?.error?.detail || 'Invalid staff credentials.');
      }
    });
  }
}
