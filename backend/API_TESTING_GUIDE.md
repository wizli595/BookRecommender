# API Testing Guide

This guide provides example requests for testing the Book Recommendation API.

## Prerequisites

- Neo4j database running
- Application running (`npm run start:dev`)
- Optional: Run seed script first (`npm run seed`)

## Base URL

```
http://localhost:3000
```

## 1. Authentication

### Register a New User

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "testuser@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "username": "testuser",
    "email": "testuser@example.com",
    "role": "USER"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }'
```

**Save the token for subsequent requests:**
```bash
TOKEN="your-jwt-token-here"
```

## 2. Books

### Get All Books (with pagination)

```bash
curl -X GET "http://localhost:3000/books?page=1&limit=10"
```

### Search Books by Title

```bash
curl -X GET "http://localhost:3000/books?title=harry&page=1&limit=5"
```

### Get a Specific Book

```bash
curl -X GET http://localhost:3000/books/<book-id>
```

### Create a Book (Admin Only)

```bash
curl -X POST http://localhost:3000/books \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "The Lord of the Rings",
    "author": "J.R.R. Tolkien",
    "description": "Epic fantasy trilogy",
    "publishedYear": 1954,
    "categoryId": "<category-id>"
  }'
```

### Update a Book (Admin Only)

```bash
curl -X PATCH http://localhost:3000/books/<book-id> \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Updated description"
  }'
```

### Delete a Book (Admin Only)

```bash
curl -X DELETE http://localhost:3000/books/<book-id> \
  -H "Authorization: Bearer $TOKEN"
```

## 3. Categories

### Get All Categories

```bash
curl -X GET http://localhost:3000/categories
```

### Create a Category (Admin Only)

```bash
curl -X POST http://localhost:3000/categories \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Thriller"
  }'
```

### Get Books in a Category

```bash
curl -X GET http://localhost:3000/categories/<category-id>/books
```

## 4. User Interactions

### React to a Book

**Like a Book:**
```bash
curl -X POST http://localhost:3000/interactions/books/<book-id>/react \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reactionType": "LIKES"
  }'
```

**Love a Book:**
```bash
curl -X POST http://localhost:3000/interactions/books/<book-id>/react \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reactionType": "LOVES"
  }'
```

**Hate a Book:**
```bash
curl -X POST http://localhost:3000/interactions/books/<book-id>/react \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reactionType": "HATES"
  }'
```

### Remove Reaction

```bash
curl -X DELETE http://localhost:3000/interactions/books/<book-id>/react \
  -H "Authorization: Bearer $TOKEN"
```

### Add to Favorites

```bash
curl -X POST http://localhost:3000/interactions/books/<book-id>/favorite \
  -H "Authorization: Bearer $TOKEN"
```

### Remove from Favorites

```bash
curl -X DELETE http://localhost:3000/interactions/books/<book-id>/favorite \
  -H "Authorization: Bearer $TOKEN"
```

### Get My Reactions

```bash
curl -X GET http://localhost:3000/interactions/my-reactions \
  -H "Authorization: Bearer $TOKEN"
```

### Get My Favorites

```bash
curl -X GET http://localhost:3000/interactions/my-favorites \
  -H "Authorization: Bearer $TOKEN"
```

### Get Book Reactions Summary

```bash
curl -X GET http://localhost:3000/interactions/books/<book-id>/reactions-summary \
  -H "Authorization: Bearer $TOKEN"
```

**Response:**
```json
{
  "bookId": "uuid",
  "bookTitle": "Harry Potter...",
  "likesCount": 10,
  "hatesCount": 2,
  "lovesCount": 25,
  "favoritesCount": 18
}
```

### Get Users Who Reacted

```bash
# Get users who LOVED a book
curl -X GET "http://localhost:3000/interactions/books/<book-id>/users-reacted?type=LOVES" \
  -H "Authorization: Bearer $TOKEN"

# Get users who LIKED a book
curl -X GET "http://localhost:3000/interactions/books/<book-id>/users-reacted?type=LIKES" \
  -H "Authorization: Bearer $TOKEN"
```

### Get Users Who Favorited

```bash
curl -X GET http://localhost:3000/interactions/books/<book-id>/users-favorited \
  -H "Authorization: Bearer $TOKEN"
```

## 5. Recommendations

### Get Personalized Recommendations

```bash
curl -X GET "http://localhost:3000/recommendations/for-me?limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

**Response includes:**
- Recommended books based on similar users' preferences
- Similarity score
- Number of similar users who recommended it

### Get Similar Books

```bash
curl -X GET "http://localhost:3000/recommendations/similar/<book-id>?limit=5"
```

**Response includes:**
- Books similar based on categories and user interactions
- Similarity score

### Get Trending Books

```bash
curl -X GET "http://localhost:3000/recommendations/trending?limit=10"
```

**Books with most interactions in the last 30 days**

### Get Popular Books

```bash
curl -X GET "http://localhost:3000/recommendations/popular?limit=10"
```

**Books with most interactions overall**

## 6. Users

### Get My Profile

```bash
curl -X GET http://localhost:3000/users/profile \
  -H "Authorization: Bearer $TOKEN"
```

**Response:**
```json
{
  "id": "uuid",
  "username": "testuser",
  "email": "testuser@example.com",
  "role": "USER",
  "createdAt": "2025-01-02T...",
  "likesCount": 5,
  "lovesCount": 3,
  "hatesCount": 1,
  "favoritesCount": 4
}
```

### Get All Users (Admin Only)

```bash
curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer $TOKEN"
```

## Testing Workflow Example

Here's a complete workflow to test the recommendation system:

```bash
# 1. Register and login
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"password123"}' \
  | jq -r '.accessToken')

# 2. Get all books
BOOKS=$(curl -s -X GET "http://localhost:3000/books?limit=5")
echo $BOOKS | jq '.data[0].id'

# 3. Love a book
BOOK_ID="<first-book-id-from-above>"
curl -X POST http://localhost:3000/interactions/books/$BOOK_ID/react \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"reactionType":"LOVES"}'

# 4. Add to favorites
curl -X POST http://localhost:3000/interactions/books/$BOOK_ID/favorite \
  -H "Authorization: Bearer $TOKEN"

# 5. Get personalized recommendations
curl -X GET "http://localhost:3000/recommendations/for-me?limit=5" \
  -H "Authorization: Bearer $TOKEN" | jq

# 6. View my profile with stats
curl -X GET http://localhost:3000/users/profile \
  -H "Authorization: Bearer $TOKEN" | jq
```

## Notes

- Replace `<book-id>`, `<category-id>` with actual UUIDs from your database
- If using the seed script, use the test credentials:
  - Admin: `admin` / `admin123`
  - Users: `alice`, `bob`, `charlie` / `password123`
- All authenticated endpoints require the `Authorization: Bearer <token>` header
- Admin-only endpoints will return 403 Forbidden for regular users

## Using Swagger UI

For an interactive API testing experience, visit:
```
http://localhost:3000/api
```

The Swagger UI provides:
- Complete API documentation
- Interactive request testing
- Request/response schemas
- Authentication support (click "Authorize" to add your JWT token)
