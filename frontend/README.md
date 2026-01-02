# BookRecommender Frontend

A modern React frontend for the BookRecommender platform, built with Vite, TanStack Query, TanStack Router, and Tailwind CSS.

## 📦 Dependencies

- **React 18**: UI framework
- **Vite**: Fast build tool and dev server
- **TypeScript**: Type safety
- **TanStack Router**: Type-safe routing with protected routes
- **TanStack Query v5**: Server state management with automatic caching
- **Axios**: HTTP client with interceptors for auth/cookies
- **Tailwind CSS v4**: Utility-first styling
- **Lucide React**: Icon library

## 🚀 Features

### ✅ Completed Features
- **Authentication System**
  - Login/Register with JWT tokens and httpOnly cookies
  - Cookie-based session management (automatic with axios interceptors)
  - Auth context for global state
  - Protected routes (recommendations, admin)

- **Routing**
  - TanStack Router with type-safe dynamic routes
  - Admin-only routes with automatic redirects
  - Protected routes requiring authentication
  - Automatic redirects for unauthorized access

- **Book Management**
  - Browse books with pagination
  - Search books by title/author/category
  - View detailed book information
  - Similar books recommendations

- **User Interactions** (with TanStack Query mutations)
  - Like/Unlike books
  - Hate/Unhate books
  - Love/Unlove books
  - Favorite/Unfavorite books
  - Automatic cache invalidation after mutations

- **Recommendations** (TanStack Query with caching)
  - Personalized recommendations (requires auth)
  - Trending books
  - Popular books
  - All with pagination

- **Admin Dashboard**
  - Admin-only access (role-based)
  - Manage books
  - Manage categories

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable React components
│   │   ├── Header.tsx
│   │   ├── BookCard.tsx
│   │   ├── ReactionButtons.tsx
│   │   ├── Loading.tsx
│   │   └── Error.tsx
│   ├── pages/               # Page components (route handlers)
│   │   ├── HomePage.tsx
│   │   ├── BrowsePage.tsx
│   │   ├── BookDetailsPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── RecommendationsPage.tsx
│   │   └── AdminPage.tsx
│   ├── hooks/               # Custom React hooks (TanStack Query)
│   │   ├── useBooks.ts       # Query/mutations for books
│   │   ├── useReactions.ts   # Query/mutations for reactions
│   │   └── useRecommendations.ts # Query/mutations for recommendations
│   ├── context/             # Context providers
│   │   └── AuthContext.tsx   # Authentication state
│   ├── lib/                 # Utilities and core setup
│   │   ├── axios.ts         # Axios instance with interceptors
│   │   ├── router.tsx       # TanStack Router setup with protected routes
│   │   └── utils.ts         # Helper functions
│   ├── types/               # TypeScript types
│   │   └── index.ts         # All API and domain types
│   ├── index.css            # Tailwind CSS directives
│   └── main.tsx             # React entry point
├── vite.config.ts           # Vite configuration with path aliases
├── tsconfig.json            # TypeScript configuration
├── tailwind.config.js       # Tailwind CSS configuration
├── postcss.config.js        # PostCSS configuration
├── .env.example             # Environment variable template
└── .env.local               # Local environment variables (git-ignored)
```

## 🔧 Setup & Installation

### Prerequisites
- Node.js 18+
- Backend running on `http://localhost:3000`

### Installation

```bash
cd frontend
npm install
```

### Environment Variables

Create `.env.local`:
```
VITE_API_URL=http://localhost:3000/api
```

## 🏃 Running the Application

### Development Server
```bash
npm run dev
```
- Starts Vite dev server on `http://localhost:5173`
- Hot module replacement enabled
- Proxies `/api` requests to backend

### Production Build
```bash
npm run build
```
- Outputs optimized bundle to `dist/`
- TypeScript checked before build
- ~119 kB gzipped size

### Preview Production Build
```bash
npm run preview
```

## 📡 API Integration

### Axios Client Setup (`src/lib/axios.ts`)
- Auto-attaches JWT tokens from localStorage
- Reads cookies automatically (withCredentials: true)
- Handles 401 responses by redirecting to login
- Configurable base URL via `VITE_API_URL`

### TanStack Query Setup (`src/main.tsx`)
- Global QueryClient with 5-minute stale time
- 10-minute garbage collection time
- Automatic cache invalidation after mutations
- Optimistic updates support

### TanStack Router Setup (`src/lib/router.tsx`)
- Type-safe route definitions
- Dynamic routes with params (e.g., `/books/$id`)
- Protected routes with auth checks
- Admin-only routes with role validation
- Automatic redirects for unauthorized access

## 🔐 Authentication Flow

1. User registers/logs in
2. Backend returns JWT token + sets httpOnly cookie
3. Frontend stores user data in localStorage
4. Axios interceptor auto-includes token in requests
5. Router checks auth status and redirects as needed
6. On logout, token/cookie cleared, user redirected to login

## 🚀 TanStack Query Hooks

All hooks use TanStack Query for:
- Automatic background refetching
- Smart caching
- Loading/error states
- Automatic retry on failure
- Optimistic updates for mutations
- Cache invalidation

Example:
```tsx
const { data: books, isLoading, error } = useBooks({ page: 1, limit: 12 });
const likeBook = useLikeBook();

// Mutation with automatic cache invalidation
await likeBook.mutate(bookId);
```

## 🛣️ Router Features

- **Type-safe navigation**: Routes are type-checked
- **Protected routes**: AuthGuard wrapper for authenticated pages
- **Admin routes**: AdminGuard wrapper for admin-only pages
- **Automatic redirects**: Unauthorized users redirected to login
- **Dynamic routes**: Support for params like `$id`

Example:
```tsx
// Navigate with type safety
navigate({ to: '/books/$id', params: { id: '123' } })

// Protected route auto-redirects if not authenticated
<ProtectedRoute>
  <RecommendationsPage />
</ProtectedRoute>
```

## 🎨 Styling

- **Tailwind CSS v4**: Utility-first framework
- **Custom colors**: Primary blue palette
- **Responsive design**: Mobile-first approach
- **Dark mode ready**: Easily extensible

## 📊 State Management

### Global State
- **Authentication**: AuthContext (user, loading, isAuthenticated)
- **API Data**: TanStack Query (automatic caching)

### Local State
- Page-specific pagination, filters (useState)

## 🔄 Request/Response Lifecycle

```
1. Component calls hook (e.g., useBooks())
2. TanStack Query checks cache
3. If stale or missing → axios makes request
4. Axios adds auth token via interceptor
5. Backend returns data with JWT/cookie
6. TanStack Query caches response
7. Component renders with data
8. Mutations trigger cache invalidation
9. Fresh data auto-fetched
```

## 🐛 Debugging

### Enable TanStack Query DevTools (optional)
```bash
npm install @tanstack/react-query-devtools
```

### Axios Logging
Check browser console Network tab for API requests

### Router Debugging
Navigate logs route changes to console

## 📱 Responsive Breakpoints

- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px

## ✨ Next Steps for Enhancement

- [ ] Add book reviews/ratings
- [ ] Implement wishlist feature
- [ ] Add social sharing
- [ ] Email notifications
- [ ] Advanced search filters
- [ ] User profile customization
- [ ] Reading progress tracking
- [ ] Dark mode toggle
- [ ] Multi-language support

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/amazing-feature`
2. Commit changes: `git commit -m 'Add amazing feature'`
3. Push to branch: `git push origin feature/amazing-feature`
4. Open Pull Request

## 📄 License

MIT License - see LICENSE file for details

    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
