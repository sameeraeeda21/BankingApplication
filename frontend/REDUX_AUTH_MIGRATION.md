# NovaBank — Redux Toolkit Auth Migration Guide

## What changed (and what stayed the same)

The existing Context-based auth system (`AuthContext`, `AuthProvider`, `useAuth`) has been
replaced with Redux Toolkit. Everything **outside** of auth is untouched — ThemeContext,
AccountContext, all page components, CSS, and the Spring Boot backend stay exactly as they are.

---

## New files

| File | Purpose |
|---|---|
| `src/store/store.js` | Redux store — single source of truth |
| `src/store/slices/authSlice.js` | Auth state, `loginUser` / `logoutUser` thunks, selectors |
| `src/hooks/useAuth.js` | Drop-in hook replacement for the old `useAuth()` |

## Modified files

| File | What changed |
|---|---|
| `src/index.js` | Wrapped app with `<Provider store={store}>`, removed `<AuthProvider>`, called `injectStore()` |
| `src/services/api.js` | 401/403 interceptor now dispatches `clearAuth` to Redux instead of calling `removeToken()` directly |
| `src/pages/Login.js` | Uses `useAuth()` from `src/hooks/useAuth.js`; `login()` now takes `{ username, password }` |
| `src/components/ProtectedRoute.js` | Reads `loggedIn` via `useSelector(selectLoggedIn)` |
| `src/components/Layout.js` | Uses `useAuth()` from `src/hooks/useAuth.js` |
| `src/routes/AppRoutes.js` | Reads `loggedIn` + `role` via `useSelector` |
| `package.json` | Added `@reduxjs/toolkit` and `react-redux` |

## Unchanged files

`src/context/AuthContext.js` — **kept** (not imported anywhere, safe to delete after verifying nothing else uses it)  
`src/utils/auth.js` — **unchanged** (localStorage helpers; still used by the slice for persistence)  
`src/context/ThemeContext.js` — unchanged  
`src/context/AccountContext.js` — unchanged  
All page components — unchanged  
Spring Boot backend — unchanged  

---

## Install the new packages

```bash
npm install @reduxjs/toolkit react-redux
```

---

## How auth state flows

```
User clicks Sign In
      │
      ▼
Login.js  →  useAuth().login({ username, password })
      │
      ▼
hooks/useAuth.js  →  dispatch(loginUser({ username, password }))
      │
      ▼
authSlice.js / loginUser thunk
  ├─ calls POST /auth/users/login via api.js
  ├─ on success: saveToken() to localStorage, returns payload
  └─ Redux updates state: loggedIn=true, username, role, userId
      │
      ▼
useAuth().login() reads fulfilled result → navigate to dashboard
      │
      ▼
AppRoutes / ProtectedRoute read selectLoggedIn from Redux store
```

### Session persistence (page refresh)

`authSlice.js` calls `buildInitialState()` when the slice is first created.
It reads from localStorage via `hasValidToken()`, `getUsername()`, `getRole()`, `getUserId()`.
If a valid (non-expired) JWT is found, the store boots with `loggedIn: true` — exactly like before.

### Global 401/403 handling

`api.js` interceptors dispatch `clearAuth()` (a synchronous action) which:
1. Calls `removeToken()` to clear localStorage
2. Resets the Redux `auth` slice to the logged-out state
3. Redirects to `/login`

The `injectStore(store)` call in `index.js` avoids a circular import between `api.js` and `store.js`.

---

## Using auth state in any component

```js
// Option A — the useAuth hook (recommended for components that also need login/logout)
import { useAuth } from "../hooks/useAuth";

function MyComponent() {
  const { loggedIn, username, role, userId, logout } = useAuth();
  // ...
}

// Option B — useSelector directly (for read-only access, no need for login/logout)
import { useSelector } from "react-redux";
import { selectRole } from "../store/slices/authSlice";

function MyComponent() {
  const role = useSelector(selectRole);
  // ...
}
```

---

## Available selectors

```js
import {
  selectLoggedIn,   // boolean
  selectUsername,   // string
  selectRole,       // "ADMIN" | "USER" | ""
  selectUserId,     // string
  selectToken,      // string | null
  selectAuthStatus, // "idle" | "loading" | "succeeded" | "failed"
  selectAuthError,  // string | null
} from "../store/slices/authSlice";
```

---

## Redux DevTools

Install the [Redux DevTools browser extension](https://redux.js.org/tutorials/fundamentals/part-4-store#redux-devtools) to inspect state, replay actions, and time-travel debug in development.

---

## Cleanup (optional)

Once you've verified everything works, you can safely delete:
- `src/context/AuthContext.js` — replaced by the Redux slice + `useAuth` hook
