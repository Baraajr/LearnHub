import { Component, inject, OnInit, signal } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

const passwordMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const password = control.get('newPassword')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  return password === confirmPassword ? null : { passwordMismatch: true };
};

@Component({
  selector: 'app-set-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './set-password.html',
  styleUrl: './set-password.scss',
})
export class SetPassword implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);

  email = '';
  token = '';

  isSubmitting = signal(false);
  isSuccess = signal(false);
  errorMessages = signal<string[]>([]);
  showPassword = signal(false);
  showConfirmPassword = signal(false);

  form = this.fb.nonNullable.group(
    {
      newPassword: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).+$/),
        ],
      ],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordMatchValidator },
  );

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.email = params.get('email') ?? '';
      this.token = params.get('token') ?? '';

      if (!this.email || !this.token) {
        this.errorMessages.set(['Invalid password setup link.']);
      }
    });
  }

  submit(): void {
    if (!this.email || !this.token || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessages.set([]);

    const { newPassword } = this.form.getRawValue();

    this.authService
      .setPassword({
        email: this.email,
        token: this.token,
        newPassword,
      })
      .subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.isSuccess.set(true);
          this.form.reset();
        },
        error: (err) => {
          this.isSubmitting.set(false);

          const message = err.error?.message;

          this.errorMessages.set(
            typeof message === 'string'
              ? message
                  .split(';')
                  .map((e: string) => e.trim())
                  .filter(Boolean)
              : ['Unable to set password. The link may have expired.'],
          );
        },
      });
  }
}
