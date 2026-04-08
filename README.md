# my-app

React + TypeScript-projekt byggt med Vite, med Storybook for komponentutveckling.

## Snabbstart

1. Ga till projektmappen:

```bash
cd my-app
```

2. Installera beroenden:

```bash
npm install
```

3. Starta utvecklingsservern:

```bash
npm run dev
```

4. Oppna i webblasaren (vanligtvis):

```text
http://localhost:5173
```

## npm-scripts (fran my-app/package.json)

- `npm run dev`: Startar Vite i utvecklingslage med hot reload.
- `npm run build`: Kor TypeScript-build (`tsc -b`) och skapar produktionsbuild med Vite.
- `npm run lint`: Kor ESLint pa hela projektet.
- `npm run preview`: Startar lokal preview av produktionsbuild.
- `npm run storybook`: Startar Storybook pa port 6006.
- `npm run build-storybook`: Bygger en statisk Storybook-version.

## package.json-oversikt

Det finns tva package.json i workspace:

1. `../package.json` (rot)
2. `./package.json` (denna app)

### 1) Rotens package.json

Rotens package.json innehaller endast:

- dependency: `bootstrap`

Detta tyder pa att roten just nu inte ar den huvudsakliga app-mappen, utan mer en overgripande workspace-niva.

### 2) my-app/package.json

Detta ar huvudfilen for den faktiska React-appen.

#### App-dependencies

- `react`, `react-dom`: Sjalva React-runtime.
- `@tanstack/react-table`: Tabellfunktionalitet.
- `react-bootstrap`, `react-bootstrap-icons`: UI-komponenter och ikoner.

#### Dev dependencies

- `vite`, `@vitejs/plugin-react`: Buildverktyg och React-stod.
- `typescript`, `@types/*`: TypeScript och typer.
- `eslint`, `typescript-eslint`, `eslint-plugin-*`: Linting.
- `storybook`, `@storybook/*`, `@chromatic-com/storybook`: Dokumentation och komponentutveckling.
- `vitest`, `@vitest/*`, `playwright`: Teststod.

## Rekommenderat arbetsflode

- Dagligt arbete: `npm run dev`
- Kvalitet: `npm run lint`
- Infor release: `npm run build` och `npm run preview`
- UI-komponenter och docs: `npm run storybook`

## Projektstruktur (forenkling)

```text
my-app/
  src/
    component/   # ateranvandbara komponenter
    page/        # sidor/vyer
    stories/     # Storybook stories
    types/       # typer/interfaces
```

## Vanliga kommandon

```bash
# utveckling
npm run dev

# lint
npm run lint

# production build
npm run build

# preview av build
npm run preview

# storybook
npm run storybook
```

## Tips

- Kor kommandon i `my-app` om inget annat ar specificerat.
- Om du vill samla allt pa rot-niva kan du senare flytta scripts till rotens package.json eller anvanda npm workspaces.
