import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Exigeix una sessió iniciada; si no n'hi ha, redirigeix a /login amb la ruta demanada a returnUrl. */
export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  if (authService.isAuthenticated()) {
    return true;
  }
  return router.createUrlTree(['/login'], {
    queryParams: { [authService.returnUrlQueryParamName]: state.url },
  });
};
