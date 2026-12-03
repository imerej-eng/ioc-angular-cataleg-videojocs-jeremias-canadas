# Navegació i arquitectura

## Mapa de carpetes

```text
src/
  index.html
  styles.scss
  environments/
    environment.ts               URL base de l'API
  app/
    app.component.ts             App: capçalera, navegació, sessió, fil d'Ariadna i router-outlet
    app.component.html           plantilla d'App
    app.component.scss           estils d'App
    app.config.ts                Router amb preloading
    app.routes.ts                mapa de rutes principal
    video-game.routes.ts         VIDEO_GAME_ROUTES: rutes de la secció lazy de videojocs
    pages/                       pàgines: el que va en una ruta
      video-game-page/           llista i cerca (secció lazy)
      new-video-game-page/       alta, protegida (secció lazy)
      video-game-detail-page/    fitxa amb pestanyes (secció lazy)
      help-page/                 ajuda de cerca
      credits-page/              crèdits (loadComponent)
      login-page/                inici de sessió
    components/                  peces que componen les pàgines, sense URL pròpia
      video-game-search-form/    formulari de cerca i historial de cerques
      video-game-form/           formulari d'alta
      video-game-list/           llista de videojocs amb scroll virtual
      video-game-card/           fila de la llista amb un videojoc
      video-game-category-count/ recompte per categoria (contingut diferit amb @defer)
      video-game-detail/         dades d'un videojoc (pestanya Dades de la fitxa)
      video-game-tag/            etiqueta de categoria i de destacat
      login-form/                formulari d'inici de sessió
    services/                    estat compartit (signals) i peticions a l'API
    models/                      tipus del domini i guardes de tipus
    guards/                      guàrdies de ruta (authGuard)
    adapters/                    conversió entre el format de l'API i el model intern
      types/                     tipus del JSON de l'API
    validators/                  validadors dels formularis
tools/
  api/
    db.json                      dades de l'API local (json-server)
docs/                            documentació del projecte
```

## Decisions d'arquitectura

### Carpetes per tipus

Cada peça és a la carpeta del seu tipus (pàgines, components, serveis, models, guàrdies, adaptadors i validadors). No hi ha carpetes per àrea (`features/`): l'aplicació té una sola àrea gran, el catàleg. El que fa que una part es carregui de manera diferida és l'`import()` de `loadChildren` o `loadComponent`, o un bloc `@defer`, no la carpeta on és.

### Secció lazy de videojocs

Les rutes `videojocs`, `videojocs/nou` i `videojocs/:id` comparteixen el prefix i s'agrupen sota un pare sense component que es carrega amb `loadChildren` (`VIDEO_GAME_ROUTES`, a `src/app/video-game.routes.ts`). Les tres pàgines, els components que només fan servir elles i Angular CDK van al chunk de la secció (`video-game-routes` a la sortida de `ng build`). El recompte per categoria, dins d'un `@defer`, té un chunk propi (`video-game-category-count-component`).

És la pantalla inicial: el chunk es descarrega en arrencar, però no forma part del paquet inicial, i qui entra per una altra URL (`/login`, `/ajuda`) no l'ha d'esperar. `credits` es carrega amb `loadComponent` (chunk propi). Les altres pàgines són petites i s'importen de manera estàtica.

### Preloading

`app.config.ts` configura `provideRouter(routes, withPreloading(PreloadAllModules))`. Després de la primera navegació, el Router descarrega en segon pla els chunks de les rutes lazy que encara no s'han carregat (la secció de videojocs i els crèdits), de manera que en navegar-hi no cal esperar. El preloading no afecta el chunk del recompte per categoria: el descarrega el `@defer` quan el text provisional arriba a la pantalla. L'aplicació té poques seccions lazy i són petites.

### Ruta protegida dins de la secció

`videojocs/nou` té `canActivate: [authGuard]` a la seva entrada de `video-game.routes.ts`. No es protegeix tota la secció perquè la llista i la fitxa són públiques. La guàrdia només evita mostrar la pantalla: l'API local no té autenticació.

### Capes i on viu l'estat

| Capa | On és |
| --- | --- |
| Presentació | `pages/` (contenidors: carreguen, decideixen i naveguen) i `components/` (reben dades amb `@Input` i avisen amb `@Output`). |
| Lògica | `validators/`, guardes de `models/`, `guards/` i regles privades dels serveis. |
| Dades | Mètodes `get...` dels serveis, `adapters/` i `environment.ts`. |
| Estat compartit | Signals dels serveis: llista, videojoc actual, historial de cerques i sessió. |
| Estat de la URL | La cerca (`?text=`, `?categoria=`) i la pestanya de la fitxa (`?tab=`). |
