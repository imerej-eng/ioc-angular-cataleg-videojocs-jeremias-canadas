import { Routes } from '@angular/router';
import { VideoGamePageComponent } from './pages/video-game-page/video-game-page.component';
import { NewVideoGamePageComponent } from './pages/new-video-game-page/new-video-game-page.component';
import { VideoGameDetailPageComponent } from './pages/video-game-detail-page/video-game-detail-page.component';
import { authGuard } from './guards/auth.guard';

/** Rutes de la secció de videojocs, carregades amb loadChildren des de app.routes.ts. */
export const VIDEO_GAME_ROUTES: Routes = [
  {
    path: '',
    component: VideoGamePageComponent,
    title: 'Videojocs',
  },
  {
    path: 'nou',
    component: NewVideoGamePageComponent,
    canActivate: [authGuard],
    title: 'Afegir un videojoc',
    data: { breadcrumb: 'Afegir un videojoc' },
  },
  {
    path: ':id',
    component: VideoGameDetailPageComponent,
    title: 'Fitxa del videojoc',
    data: { breadcrumb: 'Fitxa del videojoc' },
  },
];
