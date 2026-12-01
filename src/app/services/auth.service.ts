import { computed, Service, signal } from '@angular/core';

@Service()
export class AuthService {
  private readonly simulatedUserName = 'usuari';
  private readonly simulatedPassword = '1234567890';
  private readonly sessionUserNameStorageKey = 'video-game-catalog.session-user-name';
  readonly returnUrlQueryParamName = 'returnUrl';

  private readonly _currentUserName = signal<string | null>(this.readSessionUserName());
  readonly currentUserName = this._currentUserName.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUserName() !== null);

  logIn(userName: string, password: string): boolean {
    const areValidCredentials =
      userName === this.simulatedUserName && password === this.simulatedPassword;
    if (!areValidCredentials) {
      return false;
    }
    this._currentUserName.set(userName);
    this.writeSessionUserName(userName);
    return true;
  }

  logOut(): void {
    this._currentUserName.set(null);
    this.writeSessionUserName(null);
  }

  private readSessionUserName(): string | null {
    try {
      const storedUserName = localStorage.getItem(this.sessionUserNameStorageKey);
      return storedUserName === this.simulatedUserName ? storedUserName : null;
    } catch (storageError: unknown) {
      console.error('Error llegint la sessió:', storageError);
      return null;
    }
  }

  private writeSessionUserName(userName: string | null): void {
    try {
      if (userName === null) {
        localStorage.removeItem(this.sessionUserNameStorageKey);
      } else {
        localStorage.setItem(this.sessionUserNameStorageKey, userName);
      }
    } catch (storageError: unknown) {
      console.error('Error desant la sessió:', storageError);
    }
  }
}
