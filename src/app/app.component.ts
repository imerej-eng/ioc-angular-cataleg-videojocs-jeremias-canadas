import { Component, inject, signal } from '@angular/core';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
  IsActiveMatchOptions,
} from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { AuthService } from './services/auth.service';

/** Un pas del fil d'Ariadna. */
interface Breadcrumb {
  label: string;
  /** URL absoluta del pas. */
  url: string;
}

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.component.scss',
  templateUrl: './app.component.html',
})
export class App {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  readonly isAuthenticated = this.authService.isAuthenticated;
  readonly currentUserName = this.authService.currentUserName;

  readonly appName = 'Catàleg de Videojocs';
  readonly exactPathLinkMatchOptions: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    matrixParams: 'ignored',
    fragment: 'ignored',
  };
  private readonly homeBreadcrumb: Breadcrumb = { label: 'Inici', url: '/' };

  readonly breadcrumbs = signal<Breadcrumb[]>([]);
  private hasActivatedFirstPage = false;

  constructor() {
    this.router.events
      .pipe(
        filter((routerEvent) => routerEvent instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.breadcrumbs.set(this.getActiveRouteBreadcrumbs()));
  }

  onSkipToMainContent(event: MouseEvent, mainElement: HTMLElement): void {
    event.preventDefault();
    mainElement.focus();
  }

  onActivatePage(mainElement: HTMLElement): void {
    if (!this.hasActivatedFirstPage) {
      this.hasActivatedFirstPage = true;
      return;
    }
    mainElement.focus();
  }

  onLogOut(mainElement: HTMLElement): void {
    this.authService.logOut();
    mainElement.focus();
    this.router.navigate(['/videojocs']);
  }

  private getActiveRouteBreadcrumbs(): Breadcrumb[] {
    const breadcrumbs: Breadcrumb[] = [this.homeBreadcrumb];
    let url = '';
    let currentRoute: ActivatedRoute | null = this.activatedRoute.root.firstChild;
    while (currentRoute !== null) {
      const routePath = currentRoute.snapshot.url.map((urlSegment) => urlSegment.path).join('/');
      if (routePath !== '') {
        url += `/${routePath}`;
      }
      const breadcrumbLabel: unknown = currentRoute.snapshot.data['breadcrumb'];
      const lastBreadcrumb = breadcrumbs[breadcrumbs.length - 1];
      const isNewBreadcrumbUrl = url !== lastBreadcrumb.url;
      if (typeof breadcrumbLabel === 'string' && isNewBreadcrumbUrl) {
        breadcrumbs.push({ label: breadcrumbLabel, url });
      }
      currentRoute = currentRoute.firstChild;
    }
    return breadcrumbs;
  }
}
