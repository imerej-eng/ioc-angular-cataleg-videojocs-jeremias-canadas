import { Routes } from '@angular/router';
import { HelpPageComponent } from './pages/help-page/help-page.component';
import { LoginPageComponent } from './pages/login-page/login-page.component';

export const routes: Routes = [
  { path: '', redirectTo: 'videojocs', pathMatch: 'full' },
  {
    path: 'videojocs',
    loadChildren: () =>
      import('./video-game.routes').then((routesModule) => routesModule.VIDEO_GAME_ROUTES),
    data: { breadcrumb: 'Videojocs' },
  },
  {
    path: 'ajuda',
    component: HelpPageComponent,
    title: 'Ajuda de cerca',
    data: { breadcrumb: 'Ajuda' },
  },
  {
    path: 'credits',
    loadComponent: () =>
      import('./pages/credits-page/credits-page.component').then(
        (pageModule) => pageModule.CreditsPageComponent,
      ),
    title: 'Crèdits',
    data: { breadcrumb: 'Crèdits' },
  },
  {
    path: 'login',
    component: LoginPageComponent,
    title: 'Inici de sessió',
    data: { breadcrumb: 'Inici de sessió' },
  },
  { path: '**', redirectTo: 'videojocs' },
];
