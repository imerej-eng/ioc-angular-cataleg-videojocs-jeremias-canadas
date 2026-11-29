import { Routes } from '@angular/router';
import { VideoGamePageComponent } from './pages/video-game-page/video-game-page.component';
import { NewVideoGamePageComponent } from './pages/new-video-game-page/new-video-game-page.component';
import { HelpPageComponent } from './pages/help-page/help-page.component';
import { VideoGameDetailPageComponent } from './pages/video-game-detail-page/video-game-detail-page.component';

export const routes: Routes = [
  { path: '', redirectTo: 'videojocs', pathMatch: 'full' },
  {
    path: 'videojocs',
    component: VideoGamePageComponent,
    title: 'Videojocs',
    data: { breadcrumb: 'Videojocs' },
  },
  {
    path: 'videojocs/nou',
    component: NewVideoGamePageComponent,
    title: 'Afegir un videojoc',
    data: { breadcrumb: 'Afegir un videojoc' },
  },
  {
    path: 'videojocs/:id',
    component: VideoGameDetailPageComponent,
    title: 'Fitxa del videojoc',
    data: { breadcrumb: 'Fitxa del videojoc' },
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
  { path: '**', redirectTo: 'videojocs' },
];
