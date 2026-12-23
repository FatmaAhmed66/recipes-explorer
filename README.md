# 🍳 Recipe Explorer

A responsive recipe discovery web app built with **Angular**, **Angular Material** and **Tailwind CSS**. Browse recipes from a public API, search and filter them, read full recipes, save favorites, and add, edit or delete recipes (simulated).

> Frontend-only project. No backend or API key is needed.

---

## ✨ Features

- **Recipe discovery:** responsive grid of recipe cards (image, name, cuisine, rating, difficulty, total time)
- **Search:** keyword search using the API search endpoint (debounced)
- **Filters:** tag and meal type (API), cuisine and difficulty (applied on the frontend)
- **Sorting:** by name (A to Z, Z to A) and rating
- **Load more:** pagination using the API's `limit`, `skip` and `total`
- **Loading, error and empty states** on every page
- **Recipe details page:** image, cuisine, meal type, rating, prep/cook time, servings, calories, ingredients and numbered instructions
- **Favorites:** add or remove with a heart button, saved in `localStorage` so they survive a refresh
- **Add recipe:** form with validation and dynamic ingredient/step lists (`POST /recipes/add`)
- **Edit recipe:** dialog on the details page (`PATCH /recipes/{id}`)
- **Delete recipe:** confirmation dialog, then `DELETE /recipes/{id}`
- **Responsive design:** desktop, tablet and mobile (hamburger menu on small screens)
- **Accessibility:** labels on icon buttons, `aria-pressed`, alt text, live regions for status

---

## 🛠 Tech stack

| Tool | Purpose |
|---|---|
| [Angular](https://angular.dev) (standalone components, signals, `@if` / `@for`) | Framework |
| [Angular Material](https://material.angular.dev) | Dialogs, snackbars, form fields, toolbar, menu, spinner |
| [Tailwind CSS](https://tailwindcss.com) | Layout, spacing and styling |
| [RxJS](https://rxjs.dev) | HTTP streams |
| [DummyJSON Recipes API](https://dummyjson.com/docs/recipes) | Data source |

---

## 🚀 Getting started

### Prerequisites

- [Node.js](https://nodejs.org) (LTS version)
- Angular CLI

```bash
npm install -g @angular/cli
```

### Run the project

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/recipe-explorer.git
cd recipe-explorer

# 2. Install dependencies
npm install

# 3. Start the dev server
ng serve --open
```

The app opens at **http://localhost:4200**.

### Build for production

```bash
ng build
```

The output is in the `dist/` folder.

### Configuration

The API base URL is set in `src/environments/environment.ts` and `environment.development.ts`:

```ts
export const environment = {
  apiBaseUrl: 'https://dummyjson.com',
};
```

---

## 📁 Project structure

```
recipe-explorer/
├─ public/                         # static files (favicon, images)
├─ src/
│  ├─ app/
│  │  ├─ core/
│  │  │  ├─ models/
│  │  │  │  └─ recipe.ts           # Recipe, RecipesResponse, RecipeInput types
│  │  │  └─ services/
│  │  │     ├─ recipe-api.ts       # all HTTP calls to DummyJSON
│  │  │     ├─ recipe-store.ts     # session-only added / edited / deleted recipes
│  │  │     └─ favorites.ts        # favorites list saved in localStorage
│  │  │
│  │  ├─ pages/
│  │  │  ├─ home/                  # discovery: search, filters, sort, grid, load more
│  │  │  ├─ recipe-details/        # full recipe + edit and delete actions
│  │  │  ├─ recipe-form/           # add a new recipe
│  │  │  └─ favorites/             # saved recipes
│  │  │
│  │  ├─ shared/
│  │  │  └─ components/
│  │  │     ├─ header/             # toolbar, navigation, mobile menu
│  │  │     ├─ recipe-card/        # card used in grids
│  │  │     ├─ favorite-button/    # heart toggle
│  │  │     ├─ confirm-dialog/     # delete confirmation
│  │  │     └─ edit-recipe-dialog/ # edit form in a dialog
│  │  │
│  │  ├─ app.config.ts             # providers (router, HttpClient, ...)
│  │  ├─ app.routes.ts             # URL to page mapping
│  │  ├─ app.html                  # root template (header + router outlet)
│  │  ├─ app.scss
│  │  └─ app.ts                    # root component
│  │
│  ├─ environments/
│  │  ├─ environment.ts
│  │  └─ environment.development.ts
│  ├─ index.html
│  └─ styles.scss                  # Tailwind import, Material theme, global styles
├─ angular.json
├─ package.json
└─ README.md
```


## 🔌 API endpoints used

Base URL: `https://dummyjson.com`

| Purpose | Method and endpoint |
|---|---|
| List (pagination and sorting) | `GET /recipes?limit=&skip=&sortBy=&order=` |
| Search | `GET /recipes/search?q=` |
| Tags list | `GET /recipes/tags` |
| By tag | `GET /recipes/tag/{tag}` |
| By meal type | `GET /recipes/meal-type/{type}` |
| Details | `GET /recipes/{id}` |
| Add (simulated) | `POST /recipes/add` |
| Update (simulated) | `PATCH /recipes/{id}` |
| Delete (simulated) | `DELETE /recipes/{id}` |

---

## 🧠 How it works

### State management

| Data | Where it lives | Survives refresh? |
|---|---|---|
| Favorites | `Favorites` service, saved to `localStorage` | ✅ Yes |
| Added, edited and deleted recipes | `RecipeStore` service, in memory | ❌ No (as the brief requires) |
| Search results, filters, loading flags | Signals in `Home` | ❌ No |

### Simulated create, update and delete

DummyJSON does not save anything: `POST`, `PATCH` and `DELETE` return a simulated response and the original data comes back on the next request. So after a successful response:

- **Add:** the new recipe is stored in `RecipeStore` and shown at the top of Home.
- **Edit:** the edited copy is kept in `RecipeStore`, and the favorites copy is updated too.
- **Delete:** after a confirmation dialog, the recipe's id is hidden for the rest of the session and removed from favorites.

Everything resets after a full page refresh.

### Filtering

DummyJSON can use only **one** of search, tag or meal type per request. The app picks one by priority (search, then tag, then meal type) and applies the remaining filters on the frontend. Cuisine and difficulty have no API endpoint, so they are always filtered on the frontend.

---
