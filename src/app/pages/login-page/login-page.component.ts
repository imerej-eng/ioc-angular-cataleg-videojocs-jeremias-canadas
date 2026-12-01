import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LoginFormComponent } from '../../components/login-form/login-form.component';
import { LoginCredentials } from '../../models/login-credentials.model';
import { AuthService } from '../../services/auth.service';

@Component({
  imports: [LoginFormComponent],
  selector: 'app-login-page',
  styleUrl: './login-page.component.scss',
  templateUrl: './login-page.component.html',
})
export class LoginPageComponent {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);

  private readonly defaultReturnUrl = '/videojocs';

  readonly areCredentialsRejected = signal<boolean>(false);

  onLogInWithCredentials(loginCredentials: LoginCredentials): void {
    const areCredentialsAccepted = this.authService.logIn(
      loginCredentials.userName,
      loginCredentials.password,
    );
    if (!areCredentialsAccepted) {
      this.areCredentialsRejected.set(true);
      return;
    }
    this.router.navigateByUrl(this.getReturnUrl());
  }

  private getReturnUrl(): string {
    return (
      this.activatedRoute.snapshot.queryParamMap.get(this.authService.returnUrlQueryParamName) ??
      this.defaultReturnUrl
    );
  }
}
