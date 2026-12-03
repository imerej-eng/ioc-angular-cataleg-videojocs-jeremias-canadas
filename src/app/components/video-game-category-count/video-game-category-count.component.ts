import { Component, Input } from '@angular/core';
import { VideoGame } from '../../models/video-game.model';
import { VIDEO_GAME_CATEGORIES, VideoGameCategory } from '../../models/video-game-category.model';

/** El nombre de videojocs d'una categoria dins dels resultats. */
interface VideoGameCategoryCount {
  /** Categoria del recompte o null per als videojocs sense categoria. */
  category: VideoGameCategory | null;
  count: number;
}

@Component({
  imports: [],
  selector: 'app-video-game-category-count',
  styleUrl: './video-game-category-count.component.scss',
  templateUrl: './video-game-category-count.component.html',
})
export class VideoGameCategoryCountComponent {
  @Input({ required: true }) videoGames!: VideoGame[];

  get videoGameCategoryCounts(): VideoGameCategoryCount[] {
    const nonEmptyVideoGameCategoryCounts: VideoGameCategoryCount[] = VIDEO_GAME_CATEGORIES.map(
      (videoGameCategory) => ({
        category: videoGameCategory,
        count: this.countVideoGamesByCategory(videoGameCategory),
      }),
    ).filter((videoGameCategoryCount) => videoGameCategoryCount.count > 0);
    const uncategorizedVideoGameCount = this.countVideoGamesByCategory(null);
    return uncategorizedVideoGameCount > 0
      ? [...nonEmptyVideoGameCategoryCounts, { category: null, count: uncategorizedVideoGameCount }]
      : nonEmptyVideoGameCategoryCounts;
  }

  private countVideoGamesByCategory(category: VideoGameCategory | null): number {
    return this.videoGames.filter((videoGame) => videoGame.category === category).length;
  }
}
