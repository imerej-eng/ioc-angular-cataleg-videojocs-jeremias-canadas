import { Service, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { VideoGame, NewVideoGame } from '../models/video-game.model';
import { RequestStatus } from '../models/request-status.model';
import { catchError, EMPTY, map, Observable, Subject, switchMap, tap, Subscription } from 'rxjs';
import { ApiVideoGame } from '../adapters/types/api-video-game.type';
import { adaptApiVideoGame, adaptNewVideoGameToApi } from '../adapters/video-game.adapter';
import { VideoGameSearchCriteria } from '../models/video-game-search-criteria.model';
import { RequestErrorKind } from '../models/request-error-kind.model';

@Service()
export class VideoGameService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiBaseUrl;
  private readonly videoGamesUrl = `${this.apiBaseUrl}/videoGames`;

  private readonly emptyVideoGameSearchCriteria: VideoGameSearchCriteria = {
    searchText: '',
    category: '',
  };
  private readonly videoGameSearchCriteria$ = new Subject<VideoGameSearchCriteria>();
  private lastVideoGameSearchCriteria: VideoGameSearchCriteria = this.emptyVideoGameSearchCriteria;

  private readonly _videoGames = signal<VideoGame[]>([]);
  readonly videoGames = this._videoGames.asReadonly();

  private readonly _videoGameListStatus = signal<RequestStatus>('initial');
  readonly videoGameListStatus = this._videoGameListStatus.asReadonly();

  private readonly _currentVideoGame = signal<VideoGame | null>(null);
  readonly currentVideoGame = this._currentVideoGame.asReadonly();

  private readonly _currentVideoGameStatus = signal<RequestStatus>('initial');
  readonly currentVideoGameStatus = this._currentVideoGameStatus.asReadonly();

  private readonly _currentVideoGameErrorKind = signal<RequestErrorKind | null>(null);
  readonly currentVideoGameErrorKind = this._currentVideoGameErrorKind.asReadonly();

  private currentVideoGameSubscription?: Subscription;

  constructor() {
    this.videoGameSearchCriteria$
      .pipe(
        tap((videoGameSearchCriteria) => {
          this.lastVideoGameSearchCriteria = videoGameSearchCriteria;
          this._videoGames.set([]);
          this._videoGameListStatus.set('loading');
        }),
        switchMap((videoGameSearchCriteria) =>
          this.getVideoGamesByCriteria(videoGameSearchCriteria).pipe(
            catchError((httpError: HttpErrorResponse) => {
              console.error('Error carregant els videojocs:', httpError);
              this._videoGameListStatus.set('error');
              return EMPTY;
            }),
          ),
        ),
      )
      .subscribe((foundVideoGames) => {
        this._videoGames.set(foundVideoGames);
        this._videoGameListStatus.set('success');
      });
  }

  loadVideoGamesByCriteria(videoGameSearchCriteria: VideoGameSearchCriteria): void {
    this.videoGameSearchCriteria$.next(videoGameSearchCriteria);
  }

  reloadVideoGames(): void {
    this.videoGameSearchCriteria$.next(this.lastVideoGameSearchCriteria);
  }

  loadVideoGameById(id: string): void {
    this.currentVideoGameSubscription?.unsubscribe();
    this._currentVideoGame.set(null);
    this._currentVideoGameErrorKind.set(null);
    this._currentVideoGameStatus.set('loading');
    this.currentVideoGameSubscription = this.getVideoGameById(id).subscribe({
      next: (foundVideoGame) => {
        this._currentVideoGame.set(foundVideoGame);
        this._currentVideoGameStatus.set('success');
      },
      error: (httpError: HttpErrorResponse) => {
        console.error('Error carregant el videojoc:', httpError);
        this._currentVideoGameErrorKind.set(this.getRequestErrorKind(httpError.status));
        this._currentVideoGameStatus.set('error');
      },
    });
  }

  addVideoGame(newVideoGame: NewVideoGame): Observable<VideoGame> {
    return this.http
      .post<ApiVideoGame>(this.videoGamesUrl, adaptNewVideoGameToApi(newVideoGame))
      .pipe(
        map(adaptApiVideoGame),
        tap(() => this.reloadVideoGames()),
      );
  }

  getVideoGamesByCriteria(
    videoGameSearchCriteria: VideoGameSearchCriteria,
  ): Observable<VideoGame[]> {
    return this.http.get<ApiVideoGame[]>(this.videoGamesUrl).pipe(
      map((apiVideoGames) => apiVideoGames.map(adaptApiVideoGame)),
      map((adaptedVideoGames) =>
        this.filterVideoGamesByCriteria(adaptedVideoGames, videoGameSearchCriteria),
      ),
    );
  }

  getVideoGameById(id: string): Observable<VideoGame> {
    return this.http.get<ApiVideoGame>(`${this.videoGamesUrl}/${id}`).pipe(map(adaptApiVideoGame));
  }

  private filterVideoGamesByCriteria(
    videoGames: VideoGame[],
    videoGameSearchCriteria: VideoGameSearchCriteria,
  ): VideoGame[] {
    const searchText = videoGameSearchCriteria.searchText.toLocaleLowerCase('ca');
    return videoGames.filter(
      (videoGame) =>
        (videoGameSearchCriteria.category === '' ||
          videoGame.category === videoGameSearchCriteria.category) &&
        (videoGame.title.toLocaleLowerCase('ca').includes(searchText) ||
          videoGame.description.toLocaleLowerCase('ca').includes(searchText)),
    );
  }

  private getRequestErrorKind(status: number): RequestErrorKind {
    if (status === 0) {
      return 'network';
    }
    if (status === 404) {
      return 'notFound';
    }
    if (status >= 500) {
      return 'server';
    }
    return 'unexpected';
  }
}
