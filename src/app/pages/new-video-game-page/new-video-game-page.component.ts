import { Component, signal } from '@angular/core';
import { VideoGameFormComponent } from '../../components/video-game-form/video-game-form.component';
import { VideoGame } from '../../models/video-game.model';

@Component({
  imports: [VideoGameFormComponent],
  selector: 'app-new-video-game-page',
  styleUrl: './new-video-game-page.component.scss',
  templateUrl: './new-video-game-page.component.html',
})
export class NewVideoGamePageComponent {
  readonly lastCreatedVideoGame = signal<VideoGame | null>(null);

  onRegisterCreatedVideoGame(createdVideoGame: VideoGame): void {
    this.lastCreatedVideoGame.set(createdVideoGame);
  }
}
