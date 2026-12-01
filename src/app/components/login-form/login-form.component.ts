import { Component, EventEmitter, inject, Output } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LoginCredentials } from '../../models/login-credentials.model';
import { notBlankValidator } from '../../validators/common.validators';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-login-form',
  styleUrl: './login-form.component.scss',
  templateUrl: './login-form.component.html',
})
export class LoginFormComponent {
  private readonly nonNullableFormBuilder = inject(NonNullableFormBuilder);

  readonly loginForm = this.nonNullableFormBuilder.group({
    userName: ['', [Validators.required, notBlankValidator]],
    password: ['', [Validators.required]],
  });

  @Output() loginCredentialsSubmitted = new EventEmitter<LoginCredentials>();

  isTouchedAndInvalid(control: AbstractControl): boolean {
    return control.touched && control.invalid;
  }

  onSubmitLoginCredentials(): void {
    if (!this.loginForm.valid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    const loginFormValue = this.loginForm.getRawValue();
    const loginCredentials: LoginCredentials = {
      ...loginFormValue,
      userName: loginFormValue.userName.trim(),
    };
    this.loginCredentialsSubmitted.emit(loginCredentials);
  }
}
