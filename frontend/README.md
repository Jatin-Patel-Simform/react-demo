# Frontend: React concepts used in this POC

A guide for a .NET developer learning React. Everything here is basic React; there is nothing advanced.

## Run

```
npm install
npm run dev      # http://localhost:5173 (proxies /api to the .NET API on :5013)
npm test         # unit tests (Vitest)
npm run build    # production build
```

## Folder map

```
src/
  app/App.tsx          root component: providers + routes
  components/common/   small reusable pieces (Alert, Drawer, ConfirmDialog, StatusBadge, ...)
  components/layout/   Layout (sidebar) and ProtectedRoute
  context/             AuthContext, ThemeContext (shared state)
  hooks/useFetch.ts    the one custom hook
  pages/               one folder per screen
  services/            Axios calls to the API (like an HttpClient wrapper)
  types/               TypeScript types mirroring the API DTOs
  utils/               helpers (error messages, date formatting)
```

## The concepts, in the order you would learn them

| Concept | Where | .NET analogy / explanation |
|---|---|---|
| **Component** | every `.tsx` file | A function that returns markup (JSX). Like a Razor partial / view component. |
| **JSX** | all components | HTML-like syntax inside TypeScript. `{ }` embeds a C# like expression. |
| **Props** | `Alert`, `StatusBadge`, `Drawer`, `Stat` | Inputs passed to a component, like method parameters. Read-only. |
| **Callback props** | `CustomerForm` (`onSubmit`, `onCancel`), `Drawer` (`onClose`) | Child tells parent something happened by calling a function the parent passed in (like an event/delegate). |
| **`useState`** | forms, search boxes, drawer open/closed | Memory of a component. Calling the setter re-renders it. |
| **Controlled inputs** | `LoginPage`, `CustomerForm`, search boxes | `value` comes from state, `onChange` updates state. |
| **Conditional rendering** | every page | `{loading && <LoadingState />}`, so each screen shows loading, error, empty or data. |
| **Lists and `key`** | tables | `array.map(...)` produces rows (like LINQ `Select`); `key` identifies each row. |
| **`useEffect`** | `useFetch`, `AuthContext`, `ThemeContext` | Run code after render: call the API, save to localStorage. The dependency array says when to run again. |
| **Effect cleanup** | `useFetch` | The returned function runs before the next effect, so slow old responses are ignored. |
| **Custom hook** | `useFetch` | A function that reuses hooks. Every page gets `{ data, loading, error, reload }` from it. |
| **Context** | `AuthContext`, `ThemeContext` | Shared state any component can read without passing props down (like a scoped service). |
| **Routing** | `App.tsx` | `BrowserRouter`, `Routes`, `Route`, `Link`, `NavLink`, `useNavigate`, `useParams` (URL parameters like `:id`), `useSearchParams` (`?expired=1`). |
| **Layout route + `Outlet`** | `Layout` | Like a master page; `<Outlet />` is where the current page appears. |
| **Protected route** | `ProtectedRoute` | Redirects signed-out users to `/login` (the API still enforces security). |

## Shared state (Context)

- `AuthContext`: current user, `login()`, `logout()`. On startup it asks the API `/auth/me` once (the HttpOnly cookie is sent automatically).
- `ThemeContext`: `light` / `dark`. A `useEffect` sets `data-bs-theme` on `<html>` and saves the choice in localStorage.

Each follows the same 3 steps: create the context, a Provider component holding the state, and a small `useX()` hook to read it.

## CRUD pattern

- Lists load with `useFetch`. Search text is state, so changing it re-fetches.
- **Create / edit** open in a slide-over `Drawer` on the same page, so Cancel and Save leave you where you were. `CustomerDrawer` serves both create (`customer = null`) and edit.
- After saving, the page shows a green message and calls `reload()`.
- **Delete** asks via `ConfirmDialog`; server errors (such as "customer has orders") show in a red message.
- Forms validate on the client first, then show server field errors if the API rejects the data.

## API integration

`services/apiClient.ts` is one Axios instance with `withCredentials` (cookie auth) and one interceptor: any 401 sends the user to `/login`. Services (`customerService`, ...) are plain objects of functions returning typed data.

## Tests (`npm test`, 11 tests)

| File | What it checks |
|---|---|
| `utils/errors.test.ts` | API error messages and field errors |
| `CustomerForm.test.tsx` | form validation and submit behaviour |
| `ProtectedRoute.test.tsx` | redirect, loading and signed-in cases |

## Deliberately not used

Redux, `useReducer`, `useMemo`/`useCallback`, `memo`, `lazy`/`Suspense`, error boundaries, portals, refs, and React 19 form hooks. The app is small, so plain state, effects and context are enough.
