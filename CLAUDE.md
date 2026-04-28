# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies
pnpm install

# Development (with increased memory limit)
pnpm start              # Dev server on port 7777, proxies /api -> localhost:3001

# Build
pnpm build              # Production build to build/

# Test
pnpm test               # Jest (jsdom, react-app preset)

# Docker
pnpm docker:build       # Build nginx image serving build/
pnpm docker:run         # Run container on port 7777
```

## Architecture

React 18 SPA ("个人前端") — a personal blog/portfolio site with admin dashboard. Ejected Create React App with Webpack 5.

### Directory Layout

```
src/
  index.tsx                         # Entry: Provider (Redux) > BrowserRouter > App
  App.tsx                           # useRoutes() + initial data fetches
  routes/routes.tsx                 # React Router v6, all routes lazy-loaded
  store/index.ts                    # Redux store (6 slices)
  request/
    index.tsx                       # Axios instance (auth interceptor, error handling, 401 redirect)
    api.ts                          # All API endpoint definitions
    action.ts                       # Generic API dispatch helper
  contexts/AudioContext.tsx          # Global audio player (React Context)
  components/                       # Reusable UI components
  pages/
    Layout/                         # Three-column main layout (left nav, middle content, right sidebar)
    Dashboard/                      # Main content pages (Articles, Blog, About, etc.)
    ManagementLayout/               # Admin panel (MUI Drawer + AppBar)
    Login/                          # Login page
    Resume/                         # Resume page
    dstServer/                      # DST server status page
    QQMusic/                        # QQ music integration
```

### Key Patterns

- **Styling**: MUI v5 (sx prop, styled components) + Tailwind CSS (default config)
- **State**: Redux Toolkit (`createSlice`) for global state; React Context for audio player
- **Routing**: React Router v6, all pages lazy-loaded with `React.lazy()` + `Suspense`
- **API**: Axios with 10-min timeout. JWT token in `localStorage` key `standalone-token`. Base URL from `REACT_APP_URL_ENV` env or `/api` (dev proxy).
- **Auth**: Token in localStorage, interceptor auto-attaches Bearer header. 401/301 → redirect to `/login`.
- **Dev proxy**: `src/setupProxy.js` proxies `/api` → `http://localhost:3001`

### Routes

| Path | Area |
|------|------|
| `/` | Main layout (default: redirect to `/articles`) |
| `/articles`, `/articles/:name` | Blog list / article detail |
| `/music`, `/date`, `/about`, `/study` | Content pages |
| `/qqmusic`, `/userinfo` | QQ music features |
| `/management/*` | Admin: write/edit MD, manage tags/pics/comments, OCR, DeepSeek chat |
| `/login` | Authentication |
| `/resume`, `/components`, `/dst/server` | Standalone pages |

### Deployment

Nginx container serving the SPA: `/api/` requests proxy to `http://127.0.0.1:3000/`. `try_files` fallback for client-side routing. Production API at `https://syswing.icu/api`.
