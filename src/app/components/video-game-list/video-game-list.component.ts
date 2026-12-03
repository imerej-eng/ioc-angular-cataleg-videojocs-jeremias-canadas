import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { VideoGame } from '../../models/video-game.model';
import { VideoGameCardComponent } from '../video-game-card/video-game-card.component';
import { ScrollingModule } from '@angular/cdk/scrolling';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VideoGameCardComponent, ScrollingModule],
  selector: 'app-video-game-list',
  styleUrl: './video-game-list.component.scss',
  templateUrl: './video-game-list.component.html',
})
export class VideoGameListComponent {
  @Input({ required: true }) videoGames!: VideoGame[];
  @Input() selectedVideoGameId: string | undefined = undefined;
  @Output() selected = new EventEmitter<VideoGame>();

  readonly videoGameRowHeightPx = 80;

  trackByVideoGameId(_index: number, videoGame: VideoGame): string {
    return videoGame.id;
  }

  onSelectVideoGame(videoGame: VideoGame): void {
    this.selected.emit(videoGame);
  }
}
