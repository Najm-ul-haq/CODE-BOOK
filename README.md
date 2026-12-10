# CODE BOOK

CODE BOOK is a React and Vite website for presenting the studio, services, and projects.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. On Windows PowerShell, use `npm.cmd` if the
shell blocks `npm` scripts.

Create a production build with:

```sh
npm run build
```

## Project structure

```text
index.html, main.jsx     Vite's single-page application entry point
src/
  app/                   Router, app shell, and loading UI
  components/            Shared page components and component styles
  data/                  Static project content
  hooks/                 Shared React hooks
  pages/                 Home and projects pages
  styles/                Global styles
```

The app uses React Router for client-side navigation. Its routes are `/`,
`/products`, `/projects/lightning`, `/projects/next-station`, and
`/projects/zaroorat`. Product content is centralized in `src/data/projects.js`
and sorted newest-first by each entry's `createdAt` date. Add a creation date
when adding a product to place it automatically in the listing. Lightning's
release URL is configured in the `repositoryUrl` field in that file. The previous
`.html` project URLs redirect to their new routes. Vercel rewrites direct
requests for app routes to `index.html`; other static hosts need an equivalent
SPA fallback. Pages are lazy-loaded with `Suspense`, and page-specific state
stays local because it is not shared across the application.
