import { Component, inject, signal } from '@angular/core';
import { VideoGameSearchFormComponent } from '../../components/video-game-search-form/video-game-search-form.component';
import { VideoGameListComponent } from '../../components/video-game-list/video-game-list.component';
import { VideoGame } from '../../models/video-game.model';
import { VideoGameService } from '../../services/video-game.service';
import { VideoGameSearchCriteria } from '../../models/video-game-search-criteria.model';
import { VideoGameSearchHistoryService } from '../../services/video-game-search-history.service';
import { ActivatedRoute, ParamMap, Params, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { isVideoGameCategory } from '../../models/video-game-category.model';
import { VideoGameCategoryCountComponent } from '../../components/video-game-category-count/video-game-category-count.component';

@Component({
  imports: [VideoGameListComponent, VideoGameSearchFormComponent, VideoGameCategoryCountComponent],
  selector: 'app-video-game-page',
  styleUrl: './video-game-page.component.scss',
  templateUrl: './video-game-page.component.html',
})
export class VideoGamePageComponent {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly videoGameService = inject(VideoGameService);
  private readonly videoGameSearchHistoryService = inject(VideoGameSearchHistoryService);
  readonly videoGames = this.videoGameService.videoGames;
  readonly videoGameListStatus = this.videoGameService.videoGameListStatus;
  readonly savedVideoGameSearches = this.videoGameSearchHistoryService.savedVideoGameSearches;

  private readonly searchTextQueryParamName = 'text';
  private readonly categoryQueryParamName = 'categoria';

  readonly appliedVideoGameSearchCriteria = signal<VideoGameSearchCriteria>(
    this.getEmptyVideoGameSearchCriteria(),
  );

  constructor() {
    this.activatedRoute.queryParamMap
      .pipe(
        map((routeQueryParamMap) => this.getVideoGameSearchCriteria(routeQueryParamMap)),
        takeUntilDestroyed(),
      )
      .subscribe((videoGameSearchCriteria) =>
        this.applyVideoGameSearchCriteria(videoGameSearchCriteria),
      );
  }

  onSearchVideoGames(videoGameSearchCriteria: VideoGameSearchCriteria): void {
    this.videoGameSearchHistoryService.addSavedVideoGameSearch(videoGameSearchCriteria);
    this.router.navigate([], {
      relativeTo: this.activatedRoute,
      queryParams: this.getVideoGameSearchQueryParams(videoGameSearchCriteria),
      queryParamsHandling: 'merge',
    });
  }

  onClearSavedVideoGameSearches(): void {
    this.videoGameSearchHistoryService.clearSavedVideoGameSearches();
  }

  onRetryVideoGameList(): void {
    this.videoGameService.reloadVideoGames();
  }

  onSelectVideoGame(videoGame: VideoGame): void {
    this.router.navigate(['/videojocs', videoGame.id]);
  }

  private getEmptyVideoGameSearchCriteria(): VideoGameSearchCriteria {
    return { searchText: '', category: '' };
  }

  private getVideoGameSearchCriteria(routeQueryParamMap: ParamMap): VideoGameSearchCriteria {
    const categoryValue = routeQueryParamMap.get(this.categoryQueryParamName);
    return {
      searchText: (routeQueryParamMap.get(this.searchTextQueryParamName) ?? '').trim(),
      category: isVideoGameCategory(categoryValue) ? categoryValue : '',
    };
  }

  private getVideoGameSearchQueryParams(videoGameSearchCriteria: VideoGameSearchCriteria): Params {
    return {
      [this.searchTextQueryParamName]:
        videoGameSearchCriteria.searchText === '' ? null : videoGameSearchCriteria.searchText,
      [this.categoryQueryParamName]:
        videoGameSearchCriteria.category === '' ? null : videoGameSearchCriteria.category,
    };
  }

  private applyVideoGameSearchCriteria(videoGameSearchCriteria: VideoGameSearchCriteria): void {
    this.appliedVideoGameSearchCriteria.set(videoGameSearchCriteria);
    this.videoGameService.loadVideoGamesByCriteria(videoGameSearchCriteria);
  }
}
