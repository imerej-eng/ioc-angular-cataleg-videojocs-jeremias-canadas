# Catàleg de Videojocs

## Autor/a

Jeremias Cañadas Oliva

## Descripció

Aplicació Angular que mostra un catàleg de videojocs carregat des d'una API local amb `json-server`. Té navegació per rutes amb fil d'Ariadna: la llista amb cerca per text i per categoria (que també es pot escriure a la URL), la fitxa de cada videojoc amb pestanyes, l'alta de videojocs protegida amb un inici de sessió simulat, una pàgina d'ajuda i una de crèdits. La cerca té validacions i desa les últimes cerques al navegador. La llista fa servir scroll virtual i el recompte per categoria es carrega de manera diferida. De cada videojoc es mostra el títol, la descripció, la plataforma, la categoria, la data de llançament, la valoració i si està destacat.

## Versions utilitzades

- Node.js: v24.21.0
- npm: 11.19.0
- Angular CLI: 22.2.0
- Angular: 22.2.0
- Angular CDK: 22.3.2 (`^22.3.2` a `package.json`)
- TypeScript: 6.0.3 (`~6.0.2` a `package.json`)
- json-server: 1.0.0-beta.15 (dependència de desenvolupament, versió exacta)
- Vitest: 5.0.2 (`^5.0.0` a `package.json` i l'executa `ng test`)
- Git: 2.55.0.windows.5

## Com crear i executar el projecte

Per crear el projecte, executeu la comanda següent:

```bash
ng new ioc-angular-cataleg-videojocs-jeremias-canadas --routing --style=scss --ssr=false --standalone=true --file-name-style-guide=2016 --skip-git=true --package-manager=npm
```

Angular CDK es va afegir amb:

```bash
npm install @angular/cdk@22
```

Per instal·lar les dependències (inclòs Angular CDK):

```bash
npm install
```

Per arrencar l'API local, en una primera terminal (s'atura amb Ctrl+C):

```bash
npm run api
```

Per arrencar Angular, en una segona terminal:

```bash
ng serve
```

Un cop arrencat, l'aplicació es pot consultar a http://localhost:4200/. Si l'API no està arrencada, l'aplicació mostra un missatge d'error amb el botó "Reintentar".

La pàgina "Afegir un videojoc" (`/videojocs/nou`) demana iniciar la sessió. Les credencials són simulades: usuari `usuari` i contrasenya `1234567890`. La sessió es desa al navegador fins que es prem "Tanca la sessió".

Per executar els tests:

```bash
npm test
```

Per compilar la versió de producció (la sortida és a `dist/ioc-angular-cataleg-videojocs-jeremias-canadas/`; mides a [Rendiment](#rendiment)):

```bash
ng build
```

`npm run build` executa la mateixa comanda.

## Branques

- `ra1-setup`: projecte base de l'EAC1.
- `ra2-components`: interfície amb components de l'EAC2. Parteix de l'estat final de `ra1-setup` (`git switch ra2-components` i `git merge ra1-setup`).
- `ra3-serveis`: API local, serveis HTTP, models, adaptador i formularis reactius de l'EAC3. Parteix de l'estat final de `ra2-components` (`git switch ra3-serveis` i `git merge ra2-components`).
- `ra4-navegacio`: rutes, navegació, inici de sessió simulat i rendiment de l'EAC4. Parteix de l'estat final de `ra3-serveis` (`git switch ra4-navegacio` i `git merge ra3-serveis`).

## API local

- Servidor: `json-server`, instal·lat com a dependència de desenvolupament del projecte.
- Fitxer de dades: `tools/api/db.json`, col·lecció `videoGames` (18 videojocs: els 17 inicials i Mario Kart World, afegit amb POST des del formulari d'alta).
- Script de `package.json`: `"api": "json-server tools/api/db.json --port 4302"`.
- URL base: http://localhost:4302, centralitzada a `src/environments/environment.ts` (propietat `apiBaseUrl`).
- Endpoints:
  - http://localhost:4302/videoGames: GET per llegir els videojocs i POST per afegir-ne.
  - http://localhost:4302/videoGames/:id: GET d'un videojoc, per a la fitxa.

Les dades tenen el format de l'API (noms en snake_case, valoració amb coma decimal, categories escrites de maneres diferents): l'aplicació les normalitza amb un adaptador abans de mostrar-les. `json-server` desa al fitxer els videojocs afegits amb POST.

## Rutes

| URL | Pàgina | Com es carrega | Accés |
| --- | --- | --- | --- |
| `/` | Redirigeix a `/videojocs` | - | - |
| `/videojocs` | `VideoGamePageComponent`, amb la cerca a `?text=` i `?categoria=` | Secció de videojocs amb `loadChildren` | Pública |
| `/videojocs/nou` | `NewVideoGamePageComponent` | Secció de videojocs amb `loadChildren` | Amb sessió (`authGuard`) |
| `/videojocs/:id` | `VideoGameDetailPageComponent`, amb la pestanya a `?tab=dades` o `?tab=destacat` | Secció de videojocs amb `loadChildren` | Pública |
| `/ajuda` | `HelpPageComponent` | Estàtica | Pública |
| `/credits` | `CreditsPageComponent` | `loadComponent` | Pública |
| `/login` | `LoginPageComponent` | Estàtica | Pública |
| Qualsevol altra | Redirigeix a `/videojocs` | - | - |

Cada ruta té títol de pestanya i pas al fil d'Ariadna. Sense sessió, `/videojocs/nou` porta a `/login` amb la ruta demanada a `returnUrl`, i després d'iniciar la sessió s'hi torna.

Mapa de carpetes i decisions d'arquitectura a [docs/navegacio.md](docs/navegacio.md).

## Serveis

- `VideoGameService` (`src/app/services/video-game.service.ts`): GET de la llista i d'un videojoc, i POST, amb `HttpClient`, respostes adaptades, estats de càrrega i d'error, tipus d'error de la fitxa, reintent de l'última consulta i flux de cerca amb `switchMap`.
- `VideoGameSearchHistoryService` (`src/app/services/video-game-search-history.service.ts`): historial de les últimes cerques a `localStorage`, sense duplicats consecutius.
- `AuthService` (`src/app/services/auth.service.ts`): inici de sessió simulat i sessió desada a `localStorage`.

S'han creat amb:

```bash
ng generate service services/video-game --add-type-to-class-name --skip-tests
ng generate service services/video-game-search-history --add-type-to-class-name --skip-tests
ng generate service services/auth --add-type-to-class-name --skip-tests
```

Detall a [docs/serveis.md](docs/serveis.md).

## Formularis

- `VideoGameSearchFormComponent` (`src/app/components/video-game-search-form/`): formulari reactiu de cerca per text i categoria, amb validació síncrona de longitud mínima, validació asíncrona amb debounce, botó "Netejar" i historial de cerques recuperable.
- `VideoGameFormComponent` (`src/app/components/video-game-form/`): formulari reactiu d'alta que valida les dades i envia el videojoc nou amb POST.
- `LoginFormComponent` (`src/app/components/login-form/`): formulari reactiu d'inici de sessió.

Detall a [docs/formularis.md](docs/formularis.md).

## Models i adaptadors

- Model de l'API: `src/app/adapters/types/` (`ApiVideoGame`, `ApiBinaryFlag`).
- Model intern: `src/app/models/` (`VideoGame`, `NewVideoGame`, `VideoGameCategory` i `VIDEO_GAME_CATEGORIES`, `VideoGameSearchCriteria`, `SavedVideoGameSearch`, `RequestStatus`, `RequestErrorKind`, `LoginCredentials`).
- Adaptador: `src/app/adapters/video-game.adapter.ts` (`adaptApiVideoGame` i `adaptNewVideoGameToApi`).
- Validadors: `src/app/validators/common.validators.ts` i `src/app/validators/video-game-search.validators.ts`.
- Guàrdia de ruta: `src/app/guards/auth.guard.ts` (`authGuard`).

Les interfícies i la guàrdia s'han creat amb:

```bash
ng generate interface models/saved-video-game-search --type=model
ng generate interface models/video-game-search-criteria --type=model
ng generate interface models/video-game --type=model
ng generate interface models/login-credentials --type=model
ng generate interface adapters/types/api-video-game --type=type
ng generate guard guards/auth --implements=CanActivate --skip-tests
```

Els àlies de tipus (`RequestStatus`, `RequestErrorKind`, `VideoGameCategory` i `ApiBinaryFlag`), la llista `VIDEO_GAME_CATEGORIES`, l'adaptador, els validadors, el fitxer de rutes `video-game.routes.ts` i `environment.ts` s'han creat a mà.

Taula de mapatge i accions de normalització a [docs/models.md](docs/models.md).

## Components i com crear-los

Tots són components standalone.

Pàgines (`src/app/pages/`):

- `VideoGamePageComponent` (`video-game-page/`): llista i cerca. Llegeix la cerca de la URL, carrega les dades i coordina els components.
- `NewVideoGamePageComponent` (`new-video-game-page/`): alta d'un videojoc, protegida amb `authGuard`.
- `VideoGameDetailPageComponent` (`video-game-detail-page/`): fitxa d'un videojoc amb les pestanyes Dades i Destacat.
- `HelpPageComponent` (`help-page/`): ajuda de cerca.
- `CreditsPageComponent` (`credits-page/`): crèdits.
- `LoginPageComponent` (`login-page/`): inici de sessió.

Components (`src/app/components/`):

- `VideoGameSearchFormComponent` (`video-game-search-form/`): formulari de cerca i historial.
- `VideoGameFormComponent` (`video-game-form/`): formulari d'alta.
- `LoginFormComponent` (`login-form/`): formulari d'inici de sessió.
- `VideoGameListComponent` (`video-game-list/`): llista de videojocs amb scroll virtual.
- `VideoGameCardComponent` (`video-game-card/`): fila de la llista amb el títol, l'etiqueta, la data i el botó "Veure detall".
- `VideoGameCategoryCountComponent` (`video-game-category-count/`): recompte per categoria dels resultats, carregat amb `@defer`.
- `VideoGameDetailComponent` (`video-game-detail/`): dades d'un videojoc (pestanya Dades de la fitxa).
- `VideoGameTagComponent` (`video-game-tag/`): etiqueta de categoria i de destacat.

S'han creat amb:

```bash
ng generate component pages/video-game-page --add-type-to-class-name --skip-tests
ng generate component pages/new-video-game-page --add-type-to-class-name --skip-tests
ng generate component pages/video-game-detail-page --add-type-to-class-name --skip-tests
ng generate component pages/help-page --add-type-to-class-name --skip-tests
ng generate component pages/credits-page --add-type-to-class-name --skip-tests
ng generate component pages/login-page --add-type-to-class-name --skip-tests
ng generate component components/video-game-search-form --add-type-to-class-name --skip-tests
ng generate component components/video-game-form --add-type-to-class-name --skip-tests
ng generate component components/login-form --add-type-to-class-name --skip-tests
ng generate component components/video-game-list --add-type-to-class-name --skip-tests
ng generate component components/video-game-card --add-type-to-class-name --skip-tests
ng generate component components/video-game-category-count --add-type-to-class-name --skip-tests
ng generate component components/video-game-detail --add-type-to-class-name --skip-tests
ng generate component components/video-game-tag --add-type-to-class-name --skip-tests
```

## Rendiment

### Decisions

| Optimització | On | Què aporta |
| --- | --- | --- |
| `changeDetection: ChangeDetectionStrategy.OnPush` declarat | `VideoGameListComponent` i `VideoGameCardComponent` | A Angular 22 `OnPush` ja és l'estratègia per defecte; es declara per fer visible la decisió en les peces que es repeteixen per cada videojoc. Hi són compatibles: només reben dades per `@Input`, l'estat viu en signals de `VideoGameService` i cada càrrega posa un array nou, de manera que l'entrada de la llista canvia per referència. |
| Scroll virtual (`ScrollingModule` d'`@angular/cdk` 22) | `VideoGameListComponent` | La llista és un `cdk-virtual-scroll-viewport` de 22rem amb files de 80 px (`itemSize`) i `*cdkVirtualFor` amb `trackByVideoGameId`. Al DOM només hi ha les files visibles i unes quantes més, no tota la llista. El repositori té 18 videojocs: amb tan pocs el benefici és petit, però la llista queda preparada per si el catàleg creix. La captura de l'EAC4 es va fer amb el `db.json` ampliat temporalment a 90 videojocs (còpies amb id nou) i al DOM hi havia entre 7 i 9 `li`. |
| Contingut diferit (`@defer (on viewport)`) | `VideoGamePageComponent` | El recompte per categoria (`VideoGameCategoryCountComponent`) es descarrega en un chunk propi quan el text provisional arriba a la pantalla. Té `@placeholder` i `@error`. |
| Rutes amb càrrega diferida i preloading | `app.routes.ts` i `app.config.ts` | La secció de videojocs (`loadChildren`) i els crèdits (`loadComponent`) tenen chunks propis. Detall a [docs/navegacio.md](docs/navegacio.md). |

### Build de producció

Sortida de `ng build`:

| Chunk | Contingut | Mida (raw) | Mida transferida (estimada) |
| --- | --- | --- | --- |
| `main` (inicial) | App, Router, les pàgines d'ajuda i d'inici de sessió, i el codi d'Angular que comparteix tota l'aplicació | 371.03 kB | 96.77 kB |
| `styles` (inicial) | Estils globals | 61 bytes | 61 bytes |
| **Initial total** | | **371.09 kB** | **96.83 kB** |
| `video-game-routes` (lazy) | Pàgines de la secció de videojocs, els seus components i serveis, i el CDK | 72.90 kB | 16.04 kB |
| `video-game-category-count-component` (lazy) | Recompte per categoria | 1.50 kB | 682 bytes |
| `credits-page-component` (lazy) | Pàgina de crèdits | 811 bytes | 811 bytes |

Comparació amb l'exercici 4 (commit `b1cd981`, abans del scroll virtual i del `@defer`):

| | Exercici 4 | Exercici 5 | Diferència |
| --- | --- | --- | --- |
| Initial total (raw / transferit) | 344.73 kB / 93.13 kB | 371.09 kB / 96.83 kB | +26.36 kB / +3.70 kB |
| `video-game-routes` (raw / transferit) | 45.11 kB / 8.96 kB | 72.90 kB / 16.04 kB | +27.79 kB / +7.08 kB |

El CDK va al chunk de la secció de videojocs. El paquet inicial també creix perquè el codi d'`@angular/core` que necessita qualsevol chunk, com el suport de `@defer` i el que fa servir el CDK, s'inclou al paquet inicial, que és el que comparteixen tots els chunks. Transferit, l'augment és de 3.70 kB.

### Límits acceptats

- Les files tenen un alt fix de 80 px: si s'amplia només la mida del text del navegador, el contingut de la fila es retalla.
- El lector de pantalla i la cerca del navegador (Ctrl+F) només troben les files que hi ha al DOM.
- Amb `ng serve` (HMR), la consola mostra l'avís NG0751 pel contingut diferit. No és un error i amb `ng serve --no-hmr` no surt.

## Tests

- `src/app/adapters/video-game.adapter.spec.ts`: test unitari amb Vitest de l'adaptador `adaptApiVideoGame`, amb un cas per cada acció de normalització de [docs/models.md](docs/models.md).
- S'ha eliminat `src/app/app.component.spec.ts`, generat per `ng new`: comprovava el títol inicial de la plantilla, que ja no existeix, i muntava tota l'aplicació, amb peticions a l'API.

Els tests s'executen amb:

```bash
npm test
```

## Documentació

- [docs/models.md](docs/models.md): models, adaptador i taula de mapatge API -> model intern.
- [docs/serveis.md](docs/serveis.md): serveis, peticions, estats, errors, reintent, `switchMap` i sessió.
- [docs/formularis.md](docs/formularis.md): formularis, validacions i historial de cerques.
- [docs/navegacio.md](docs/navegacio.md): mapa de carpetes i decisions d'arquitectura i navegació.

## Estat de l'EAC1

EAC1 completat. Projecte base llest a la branca ra1-setup.

## Estat de l'EAC2

EAC2 completat a la branca ra2-components: llistat de videojocs amb components, filtres per text i categoria, comptador de resultats, missatge sense resultats, panell de detall, accessibilitat i disseny responsive.

## Estat de l'EAC3

EAC3 completat a la branca `ra3-serveis`:

- API local amb `json-server` i URL base centralitzada.
- Model de l'API, model intern i adaptador que normalitza les dades.
- Servei HTTP amb GET i POST, estats de càrrega i d'error, reintent de l'última consulta i `switchMap`.
- Formulari reactiu de cerca amb validació síncrona i asíncrona, debounce i historial a `localStorage`.
- Formulari d'alta que envia els videojocs nous amb POST.
- Banner d'error amb el botó "Reintentar", regions d'estat accessibles i disseny responsive.
- El filtre template-driven de l'EAC2 (`VideoGameFiltersComponent`) s'ha substituït pel formulari reactiu `VideoGameSearchFormComponent`, i el mock ja no existeix: les dades arriben de l'API.

## Estat de l'EAC4

EAC4 completat a la branca `ra4-navegacio`:

- Rutes amb la secció de videojocs carregada amb `loadChildren`, els crèdits amb `loadComponent` i preloading.
- Navegació principal amb enllaç actiu, fil d'Ariadna, títol de pestanya per ruta i enllaç per saltar al contingut principal.
- Cerca a la URL (`?text=`, `?categoria=`), que es manté amb F5 i es pot compartir.
- Fitxa de cada videojoc a `/videojocs/:id`, amb pestanyes a `?tab=` i errors diferenciats (videojoc inexistent o error de càrrega amb "Reintentar").
- Inici de sessió simulat i `authGuard` a `/videojocs/nou`, amb retorn a la ruta demanada (`returnUrl`).
- Rendiment: `OnPush` declarat a la llista i a la targeta, scroll virtual amb Angular CDK, recompte per categoria amb `@defer` i build de producció mesurat.

## Enllaç del repositori

- Repositori: https://github.com/imerej-eng/ioc-angular-cataleg-videojocs-jeremias-canadas
- Branca ra1-setup: https://github.com/imerej-eng/ioc-angular-cataleg-videojocs-jeremias-canadas/tree/ra1-setup
- Branca ra2-components: https://github.com/imerej-eng/ioc-angular-cataleg-videojocs-jeremias-canadas/tree/ra2-components
- Branca ra3-serveis: https://github.com/imerej-eng/ioc-angular-cataleg-videojocs-jeremias-canadas/tree/ra3-serveis
- Branca ra4-navegacio: https://github.com/imerej-eng/ioc-angular-cataleg-videojocs-jeremias-canadas/tree/ra4-navegacio
