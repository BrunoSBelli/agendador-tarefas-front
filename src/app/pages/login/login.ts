import { Component, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { PasswordField } from '../../shared/components/password-field/password-field';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormControl,
  Validators,
} from '@angular/forms';
import { User, UserLoginPayload } from '../../services/user';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Auth } from '../../services/auth';

@Component({
  imports: [
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    PasswordField,
    ReactiveFormsModule,
    MatProgressSpinnerModule,
  ],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
  encapsulation: ViewEncapsulation.None,
})
export class Login {
  form: FormGroup<{ email: FormControl<string>; senha: FormControl<string> }>;
  isLoading = false;

  constructor(
    private formBuilder: FormBuilder,
    private userService: User,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private authService: Auth,
  ) {
    this.form = this.formBuilder.group({
      email: this.formBuilder.control('', {
        validators: [Validators.required, Validators.email],
        nonNullable: true,
      }),
      senha: this.formBuilder.control('', {
        validators: [Validators.required, Validators.minLength(6)],
        nonNullable: true,
      }),
    });
  }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/tasks']);
    }
  }

  get emailErrors(): string | null {
    const control = this.form.get('email');
    if (control?.hasError('required')) return 'Os dados do e-mail é obrigatório';
    if (control?.hasError('email')) return 'Este e-mail é inválido';
    return null;
  }

  get passwordControl(): FormControl {
    return this.form.get('senha') as FormControl;
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.isLoading = true;
    const formData = this.form.value as UserLoginPayload;

    this.userService
      .login(formData)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck(); //"Angular, atualize a tela"
        }),
      )
      .subscribe({
        next: (response) => {
          this.authService.saveToken(response); // salva Token no LocalStorage
          this.userService.getUserbyEmail(response)?.subscribe({ // pega email pelo Token
            next: (user) => this.authService.saveUser(user), // salva email na LocalStorage
          });
          this.router.navigate(['/tasks']);
        },
        error: (error) => {
          console.error(`Erro ao logar usuário`, error);
        },
      });
  }
}
