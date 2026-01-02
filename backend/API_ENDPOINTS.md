# API Endpoints Reference

Complete list of all available endpoints in the Book Recommendation API.

## Legend
- 🔓 Public (no authentication required)
- 🔐 Authenticated (requires JWT token)
- 👑 Admin Only (requires JWT token + ADMIN role)

---

## Authentication (`/auth`)

### POST `/auth/register` 🔓
Register a new user account
- **Body:** `{ username, email, password }`
- **Returns:** User object + JWT access token

### POST `/auth/login` 🔓
Login with credentials
- **Body:** `{ username, password }`
- **Returns:** User object + JWT access token

---

## Users (`/users`)

### GET `/users/profile` 🔐
Get current user's profile with interaction statistics
- **Returns:** User details + counts (likes, loves, hates, favorites)

### GET `/users` 👑
List all users (Admin only)
- **Returns:** Array of users

### GET `/users/:id` 🔐
Get user by ID
- **Params:** `id` - User UUID
- **Returns:** User object

---

## Books (`/books`)

### GET `/books` 🔓
Browse books with search and pagination
- **Query Params:**
  - `title` (optional) - Search by title (partial match)
  - `author` (optional) - Search by author (partial match)
  - `categoryId` (optional) - Filter by category UUID
  - `page` (optional, default: 1) - Page number
  - `limit` (optional, default: 10) - Items per page
- **Returns:** 
  ```json
  {
    "data": [...books],
    "meta": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5
    }
  }
  ```

### GET `/books/:id` 🔓
Get book details by ID
- **Params:** `id` - Book UUID
- **Returns:** Book object with categories

### POST `/books` 👑
Create a new book (Admin only)
- **Body:**
  ```json
  {
    "title": "string",
    "author": "string",
    "description": "string",
    "coverUrl": "string (optional)",
    "publishedYear": number,
    "categoryId": "uuid (optional)"
  }
  ```
- **Returns:** Created book object

### PATCH `/books/:id` 👑
Update a book (Admin only)
- **Params:** `id` - Book UUID
- **Body:** Partial book object (any fields to update)
- **Returns:** Updated book object

### DELETE `/books/:id` 👑
Delete a book (Admin only)
- **Params:** `id` - Book UUID
- **Returns:** Success message

### PUT `/books/:bookId/category/:categoryId` 👑
Assign/change category for a book (Admin only)
- **Params:** 
  - `bookId` - Book UUID
  - `categoryId` - Category UUID
- **Returns:** Assignment confirmation

---

## Categories (`/categories`)

### GET `/categories` 🔓
List all categories with book counts
- **Returns:** Array of categories with `booksCount`

### GET `/categories/:id` 🔓
Get category details
- **Params:** `id` - Category UUID
- **Returns:** Category object with book count

### GET `/categories/:id/books` 🔓
Get all books in a category
- **Params:** `id` - Category UUID
- **Returns:** Array of books

### POST `/categories` 👑
Create a new category (Admin only)
- **Body:** `{ "name": "string" }`
- **Returns:** Created category

### PATCH `/categories/:id` 👑
Update category name (Admin only)
- **Params:** `id` - Category UUID
- **Body:** `{ "name": "string" }`
- **Returns:** Updated category

### DELETE `/categories/:id` 👑
Delete a category (Admin only)
- **Params:** `id` - Category UUID
- **Returns:** Success message

---

## Interactions (`/interactions`)

All interactions endpoints require authentication 🔐

### POST `/interactions/books/:bookId/react`
React to a book (LIKES, HATES, or LOVES)
- **Params:** `bookId` - Book UUID
- **Body:** `{ "reactionType": "LIKES" | "HATES" | "LOVES" }`
- **Returns:** Reaction confirmation
- **Note:** Replaces previous reaction if exists (mutual exclusivity)

### DELETE `/interactions/books/:bookId/react`
Remove your reaction from a book
- **Params:** `bookId` - Book UUID
- **Returns:** Success message

### POST `/interactions/books/:bookId/favorite`
Add book to favorites
- **Params:** `bookId` - Book UUID
- **Returns:** Favorite confirmation
- **Note:** Independent from reactions

### DELETE `/interactions/books/:bookId/favorite`
Remove book from favorites
- **Params:** `bookId` - Book UUID
- **Returns:** Success message

### GET `/interactions/my-reactions`
Get all your reactions (likes, hates, loves)
- **Returns:** Array of books with reaction types and timestamps

### GET `/interactions/my-favorites`
Get all your favorite books
- **Returns:** Array of favorite books with timestamps

### GET `/interactions/books/:bookId/reactions-summary`
Get reaction statistics for a book
- **Params:** `bookId` - Book UUID
- **Returns:**
  ```json
  {
    "bookId": "uuid",
    "bookTitle": "string",
    "likesCount": number,
    "hatesCount": number,
    "lovesCount": number,
    "favoritesCount": number
  }
  ```

### GET `/interactions/books/:bookId/users-reacted?type=LIKES`
Get list of users who reacted to a book
- **Params:** `bookId` - Book UUID
- **Query:** `type` - LIKES | HATES | LOVES
- **Returns:** Array of users with usernames and timestamps

### GET `/interactions/books/:bookId/users-favorited`
Get list of users who favorited a book
- **Params:** `bookId` - Book UUID
- **Returns:** Array of users with usernames and timestamps

---

## Recommendations (`/recommendations`)

### GET `/recommendations/for-me` 🔐
Get personalized book recommendations
- **Query:** `limit` (optional, default: 10)
- **Returns:** Array of recommended books with scores
- **Algorithm:** Collaborative filtering based on similar users

### GET `/recommendations/similar/:bookId` 🔓
Get books similar to a specific book
- **Params:** `bookId` - Book UUID
- **Query:** `limit` (optional, default: 10)
- **Returns:** Array of similar books with similarity scores
- **Algorithm:** Based on shared categories and user interactions

### GET `/recommendations/trending` 🔓
Get trending books (most interactions in last 30 days)
- **Query:** `limit` (optional, default: 10)
- **Returns:** Array of trending books with scores
- **Scoring:** LOVES×3 + LIKES×2 + FAVORITES×1

### GET `/recommendations/popular` 🔓
Get popular books (most interactions all-time)
- **Query:** `limit` (optional, default: 10)
- **Returns:** Array of popular books with scores
- **Scoring:** LOVES×3 + LIKES×2 + FAVORITES×1

---

## Complete Endpoint Summary

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/auth/register` | 🔓 | - | Register user |
| POST | `/auth/login` | 🔓 | - | Login |
| GET | `/users/profile` | 🔐 | USER | Get my profile |
| GET | `/users` | 🔐 | ADMIN | List all users |
| GET | `/users/:id` | 🔐 | USER | Get user by ID |
| GET | `/books` | 🔓 | - | Browse books |
| GET | `/books/:id` | 🔓 | - | Get book |
| POST | `/books` | 🔐 | ADMIN | Create book |
| PATCH | `/books/:id` | 🔐 | ADMIN | Update book |
| DELETE | `/books/:id` | 🔐 | ADMIN | Delete book |
| PUT | `/books/:bookId/category/:categoryId` | 🔐 | ADMIN | Assign category |
| GET | `/categories` | 🔓 | - | List categories |
| GET | `/categories/:id` | 🔓 | - | Get category |
| GET | `/categories/:id/books` | 🔓 | - | Books in category |
| POST | `/categories` | 🔐 | ADMIN | Create category |
| PATCH | `/categories/:id` | 🔐 | ADMIN | Update category |
| DELETE | `/categories/:id` | 🔐 | ADMIN | Delete category |
| POST | `/interactions/books/:bookId/react` | 🔐 | USER | React to book |
| DELETE | `/interactions/books/:bookId/react` | 🔐 | USER | Remove reaction |
| POST | `/interactions/books/:bookId/favorite` | 🔐 | USER | Add favorite |
| DELETE | `/interactions/books/:bookId/favorite` | 🔐 | USER | Remove favorite |
| GET | `/interactions/my-reactions` | 🔐 | USER | My reactions |
| GET | `/interactions/my-favorites` | 🔐 | USER | My favorites |
| GET | `/interactions/books/:bookId/reactions-summary` | 🔐 | USER | Reaction stats |
| GET | `/interactions/books/:bookId/users-reacted` | 🔐 | USER | Users who reacted |
| GET | `/interactions/books/:bookId/users-favorited` | 🔐 | USER | Users who favorited |
| GET | `/recommendations/for-me` | 🔐 | USER | Personal recommendations |
| GET | `/recommendations/similar/:bookId` | 🔓 | - | Similar books |
| GET | `/recommendations/trending` | 🔓 | - | Trending books |
| GET | `/recommendations/popular` | 🔓 | - | Popular books |

**Total Endpoints:** 31

---

## Response Status Codes

| Code | Meaning | When |
|------|---------|------|
| 200 | OK | Successful GET, PATCH, DELETE |
| 201 | Created | Successful POST |
| 400 | Bad Request | Validation error |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Forbidden | Valid token but insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource (e.g., username exists) |
| 500 | Server Error | Internal server error |

---

## Authentication Header Format

For all 🔐 endpoints, include:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Get token from `/auth/login` or `/auth/register` responses.

---

## Swagger Documentation

Interactive API documentation with request/response examples:

**URL:** http://localhost:3000/api

Features:
- Try endpoints directly from browser
- See request/response schemas
- Authentication support
- Organized by tags
- Response examples
