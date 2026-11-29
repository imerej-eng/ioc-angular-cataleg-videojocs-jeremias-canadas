import { Component, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Params, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { VideoGameDetailComponent } from '../../components/video-game-detail/video-game-detail.component';
import { VideoGameService } from '../../services/video-game.service';

/** Una pestanya de la fitxa d'un videojoc. */
type VideoGameDetailTab = 'dades' | 'destacat';

/** Les pestanyes de la fitxa d'un videojoc, en l'ordre en què es mostren. */
const VIDEO_GAME_DETAIL_TABS: readonly VideoGameDetailTab[] = ['dades', 'destacat'];

@Component({
  imports: [VideoGameDetailComponent, RouterLink],
  selector: 'app-video-game-detail-page',
  styleUrl: './video-game-detail-page.component.scss',
  templateUrl: './video-game-detail-page.component.html',
})
export class VideoGameDetailPageComponent {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly videoGameService = inject(VideoGameService);
  readonly currentVideoGame = this.videoGameService.currentVideoGame;
  readonly currentVideoGameStatus = this.videoGameService.currentVideoGameStatus;
  readonly currentVideoGameErrorKind = this.videoGameService.currentVideoGameErrorKind;

  private readonly videoGameIdRouteParamName = 'id';
  private readonly videoGameDetailTabQueryParamName = 'tab';
  private readonly defaultVideoGameDetailTab: VideoGameDetailTab = 'dades';

  readonly currentVideoGameDetailTab = toSignal(
    this.activatedRoute.queryParamMap.pipe(
      map((routeQueryParamMap) => this.getVideoGameDetailTab(routeQueryParamMap)),
    ),
    { initialValue: this.defaultVideoGameDetailTab },
  );

  constructor() {
    this.activatedRoute.paramMap
      .pipe(
        map((routeParamMap) => routeParamMap.get(this.videoGameIdRouteParamName)),
        takeUntilDestroyed(),
      )
      .subscribe((videoGameId) => this.loadRouteVideoGame(videoGameId));
  }

  isCurrentVideoGameDetailTab(videoGameDetailTab: VideoGameDetailTab): boolean {
    return this.currentVideoGameDetailTab() === videoGameDetailTab;
  }

  getVideoGameDetailTabQueryParams(videoGameDetailTab: VideoGameDetailTab): Params {
    return { [this.videoGameDetailTabQueryParamName]: videoGameDetailTab };
  }

  onRetryCurrentVideoGame(): void {
    this.loadRouteVideoGame(
      this.activatedRoute.snapshot.paramMap.get(this.videoGameIdRouteParamName),
    );
  }

  onCloseVideoGameDetail(): void {
    this.router.navigate(['/videojocs']);
  }

  private loadRouteVideoGame(videoGameId: string | null): void {
    if (videoGameId === null) {
      return;
    }
    this.videoGameService.loadVideoGameById(videoGameId);
  }

  private getVideoGameDetailTab(routeQueryParamMap: ParamMap): VideoGameDetailTab {
    const videoGameDetailTabValue = routeQueryParamMap.get(this.videoGameDetailTabQueryParamName);
    return isVideoGameDetailTab(videoGameDetailTabValue)
      ? videoGameDetailTabValue
      : this.defaultVideoGameDetailTab;
  }
}

function isVideoGameDetailTab(value: unknown): value is VideoGameDetailTab {
  return VIDEO_GAME_DETAIL_TABS.some((videoGameDetailTab) => videoGameDetailTab === value);
}
