# Serveis

Aquest document explica els serveis de l'aplicació: com es comuniquen amb l'API local, com gestionen els estats de càrrega i d'error, com es reintenta l'última consulta, on es fa servir `switchMap` i com es gestiona la sessió.

## Serveis creats

| Servei | Fitxer | Responsabilitat |
| --- | --- | --- |
| `VideoGameService` | `src/app/services/video-game.service.ts` | Peticions GET i POST a l'API, adaptació de les respostes, estats de càrrega i d'error de la llista i de la fitxa, reintent i flux de cerca. |
| `VideoGameSearchHistoryService` | `src/app/services/video-game-search-history.service.ts` | Historial de cerques a `localStorage` (detall a [formularis.md](formularis.md)). |
| `AuthService` | `src/app/services/auth.service.ts` | Inici de sessió simulat i sessió desada a `localStorage`. |

Els tres es creen amb `@Service()` i totes les pantalles veuen les mateixes dades.

## HttpClient i URL base

- `VideoGameService` injecta `HttpClient` amb `inject(HttpClient)`. No s'ha configurat `provideHttpClient()`: a Angular 22 `HttpClient` està disponible per defecte i el projecte no fa servir interceptors.
- La URL base (`http://localhost:4302`) és a `src/environments/environment.ts`, propietat `apiBaseUrl`. El servei la llegeix i hi afegeix el recurs: `http://localhost:4302/videoGames`.
- Cap component construeix URL ni fa peticions: només criden mètodes dels serveis.

## Peticions a l'API

| Mètode | Petició | Què retorna |
| --- | --- | --- |
| `getVideoGamesByCriteria(videoGameSearchCriteria)` | `GET http://localhost:4302/videoGames`, sense paràmetres | Els videojocs ja adaptats que compleixen els criteris. |
| `getVideoGameById(id)` | `GET http://localhost:4302/videoGames/:id` | El videojoc amb aquest `id`, ja adaptat. |
| `addVideoGame(newVideoGame)` | `POST http://localhost:4302/videoGames` | El videojoc creat, ja adaptat, amb l'`id` que posa `json-server`. |

**GET de la llista.** La resposta passa per `adaptApiVideoGame` i després es filtra al servei:

- categoria: `''` vol dir totes i si no, la categoria normalitzada ha de ser igual;
- text: sense distingir majúscules (`toLocaleLowerCase('ca')`), dins del títol o de la descripció i un text buit no filtra.

El filtre es fa després d'adaptar perquè l'API envia les categories escrites de maneres diferents ("PLATAFORMES", "Puzles", "Acció ", "aventura"), i només es poden comparar un cop normalitzades.

`getVideoGamesByCriteria` és públic perquè també el fa servir el validador asíncron del formulari de cerca.

**GET d'un videojoc.** `getVideoGameById` demana un sol videojoc i l'adapta amb `adaptApiVideoGame`. Si `json-server` no el troba, respon amb l'estat 404.

**POST.** `adaptNewVideoGameToApi` passa el videojoc nou al format de l'API: la valoració passa de número a text amb coma decimal (o `""` si no n'hi ha) i s'afegeix com a no destacat. La resposta passa per `adaptApiVideoGame`. Quan acaba bé, el servei torna a carregar l'última consulta (`reloadVideoGames`), de manera que la llista es refresca sola. Es subscriu el formulari d'alta, que mostra l'estat de l'enviament.

## Flux de cerca amb switchMap

Dos mètodes públics alimenten el flux. Cap fa la petició directament: posen uns criteris al `Subject` privat `videoGameSearchCriteria$`.

| Mètode | Criteris que envia | Qui el crida |
| --- | --- | --- |
| `loadVideoGamesByCriteria(videoGameSearchCriteria)` | Els criteris rebuts | `VideoGamePageComponent`, cada vegada que canvien els paràmetres `text` i `categoria` de la URL, també en arrencar (sense paràmetres, criteris buits: tots els videojocs) |
| `reloadVideoGames()` | Els últims criteris | El botó "Reintentar" i el refresc després d'un POST |

El formulari de cerca no crida el servei. La pàgina posa els criteris a la URL i, quan la URL canvia, els llegeix i crida `loadVideoGamesByCriteria`. Així una cerca es manté amb F5 i es pot compartir amb l'enllaç.

El `Subject` té una sola subscripció, al constructor de `VideoGameService`.

Cada criteri passa per:

1. `tap`: desa els criteris com a últims, buida la llista i posa l'estat a `'loading'`.
2. `switchMap`: converteix els criteris en la petició `getVideoGamesByCriteria`. Si arriben criteris nous abans que acabi, la petició anterior es cancel·la i només compta l'última cerca.
3. `catchError`, dins del `switchMap`: gestiona l'error.
4. Subscripció: desa la llista rebuda i posa l'estat a `'success'`.

## Estat de càrrega

| Senyal | Tipus | Valors |
| --- | --- | --- |
| `videoGames` | `VideoGame[]` | La llista de l'última consulta (buida mentre carrega o si falla). |
| `videoGameListStatus` | `RequestStatus` | `'initial'`, `'loading'`, `'success'` o `'error'`. |

Tots dos són de només lectura fora del servei (`asReadonly()`). La pàgina els mostra així:

- `'loading'`: "Carregant els videojocs..." en un paràgraf amb `role="status"`;
- `'success'`: "Videojocs trobats: N." (N és el nombre de videojocs de la llista) i la llista amb el recompte per categoria (diferit amb `@defer`: fins que arriba a la pantalla es veu un text provisional), o "Cap videojoc coincideix amb la cerca." si no n'hi ha cap;
- la llista i el recompte només existeixen amb `'success'`.

## Estat d'error

El `catchError` és dins del `switchMap`. Quan la petició falla:

- escriu a la consola `Error carregant els videojocs:` seguit de l'error;
- posa l'estat a `'error'`;
- retorna `EMPTY`: no arriba cap llista falsa i el flux continua viu per a la cerca següent.

Si el `catchError` fos fora del `switchMap`, el primer error tancaria el flux i les cerques següents no farien res, sense cap avís.

La pàgina mostra un banner amb el text "No s'han pogut carregar els videojocs." (`role="alert"`) i el botó "Reintentar".

## Reintent de l'última consulta

El `tap` desa cada criteri que arriba a `lastVideoGameSearchCriteria` i `reloadVideoGames()` el torna a posar al flux. El botó "Reintentar" crida `reloadVideoGames()`: repeteix exactament l'última cerca, no la llista completa.

Exemple: amb l'API aturada es cerca "Red" amb la categoria Aventura i surt el banner. S'arrenca l'API i es prem "Reintentar": torna a sortir Red Dead Redemption 2 ("Videojocs trobats: 1."), no tots els videojocs.

Ni el reintent ni el refresc després d'un POST es desen a l'historial de cerques.

## Càrrega d'un videojoc (fitxa)

`VideoGameDetailPageComponent` crida `loadVideoGameById(id)` amb l'`id` de la ruta cada vegada que canvia. El mètode:

1. cancel·la la càrrega anterior (`unsubscribe`) si encara no ha acabat;
2. buida el videojoc actual i el tipus d'error, i posa l'estat a `'loading'`;
3. es subscriu a `getVideoGameById`. Si va bé, desa el videojoc i posa l'estat a `'success'`. Si falla, escriu a la consola `Error carregant el videojoc:` seguit de l'error, desa el tipus d'error i posa l'estat a `'error'`.

| Senyal | Tipus | Valors |
| --- | --- | --- |
| `currentVideoGame` | `VideoGame \| null` | El videojoc carregat, o `null` mentre carrega o si falla. |
| `currentVideoGameStatus` | `RequestStatus` | `'initial'`, `'loading'`, `'success'` o `'error'`. |
| `currentVideoGameErrorKind` | `RequestErrorKind \| null` | El tipus d'error, o `null` si no n'hi ha. |

El tipus d'error (`RequestErrorKind`, a `src/app/models/request-error-kind.model.ts`) surt de l'estat HTTP:

| Estat HTTP | Tipus | Què mostra la fitxa (`role="alert"`) |
| --- | --- | --- |
| 0 (sense resposta, per exemple amb l'API aturada) | `'network'` | "No s'ha pogut carregar el videojoc." i el botó "Reintentar" |
| 404 | `'notFound'` | "No hi ha cap videojoc amb aquest codi.", sense "Reintentar" |
| 500 o més | `'server'` | "No s'ha pogut carregar el videojoc." i el botó "Reintentar" |
| Qualsevol altre | `'unexpected'` | "No s'ha pogut carregar el videojoc." i el botó "Reintentar" |

"Reintentar" torna a cridar `loadVideoGameById` amb l'`id` de la ruta. Un 404 no es reintenta perquè el videojoc no existeix.

## Sessió

`AuthService` simula l'inici de sessió. No fa cap petició: l'API local no té autenticació.

- Credencials simulades: usuari `usuari` i contrasenya `1234567890`.
- `logIn(userName, password)`: retorna `true` i desa el nom si les credencials són correctes, o `false` si no ho són.
- `logOut()`: esborra la sessió.
- Senyals: `currentUserName` (`string | null`, de només lectura) i `isAuthenticated` (`computed`, cert quan hi ha un nom).
- Clau de `localStorage`: `video-game-catalog.session-user-name`. En arrencar, només s'accepta el valor desat si és l'usuari simulat. Si no, no hi ha sessió.
- Els dos mètodes privats que fan servir `localStorage` tenen `try/catch`: `Error llegint la sessió:` (no hi ha sessió) i `Error desant la sessió:` (la sessió es manté fins que es recarrega).
- `returnUrlQueryParamName` (`'returnUrl'`): nom del paràmetre amb què `authGuard` envia a `/login` la ruta demanada. Després d'iniciar la sessió, `LoginPageComponent` hi navega, o a `/videojocs` si no n'hi ha.

## Qui fa servir els serveis

| Qui | Servei | Què en fa servir |
| --- | --- | --- |
| `VideoGamePageComponent` (`src/app/pages/video-game-page/`) | `VideoGameService` | `videoGames`, `videoGameListStatus`, `loadVideoGamesByCriteria`, `reloadVideoGames` |
| `VideoGamePageComponent` | `VideoGameSearchHistoryService` | `savedVideoGameSearches`, `addSavedVideoGameSearch`, `clearSavedVideoGameSearches` |
| `VideoGameDetailPageComponent` (`src/app/pages/video-game-detail-page/`) | `VideoGameService` | `currentVideoGame`, `currentVideoGameStatus`, `currentVideoGameErrorKind`, `loadVideoGameById` |
| `VideoGameFormComponent` | `VideoGameService` | `addVideoGame` |
| `matchingVideoGameExistsValidator` (el rep `VideoGameSearchFormComponent`) | `VideoGameService` | `getVideoGamesByCriteria` |
| `App` | `AuthService` | `isAuthenticated`, `currentUserName`, `logOut` |
| `LoginPageComponent` | `AuthService` | `logIn`, `returnUrlQueryParamName` |
| `authGuard` | `AuthService` | `isAuthenticated`, `returnUrlQueryParamName` |
