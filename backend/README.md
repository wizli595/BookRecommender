# Book Recommendation Platform - Backend API

A comprehensive NestJS backend application for a book recommendation platform using Neo4j graph database. Features JWT authentication, role-based access control, and graph-based recommendation algorithms.

## 🚀 Features

### Core Functionality
- **JWT Authentication**: Secure user registration and login
- **Role-Based Access Control**: ADMIN and USER roles
- **Graph Database**: Neo4j for efficient relationship management
- **REST API**: Clean, well-structured endpoints
- **Validation**: Input validation using class-validator
- **API Documentation**: Interactive Swagger/OpenAPI documentation

### Domain Model (Neo4j Graph)

#### Nodes
- **User**: `{ id, username, email, passwordHash, role, createdAt }`
- **Book**: `{ id, title, author, description, coverUrl, publishedYear, createdAt }`
- **Category**: `{ id, name }`

#### Relationships
- `(Book)-[:IN_CATEGORY]->(Category)`
- `(User)-[:LIKES { at }]->(Book)`
- `(User)-[:HATES { at }]->(Book)`
- `(User)-[:LOVES { at }]->(Book)`
- `(User)-[:FAVORITES { at }]->(Book)`

**Note**: Users can have only ONE reaction (LIKES/HATES/LOVES) per book, but FAVORITES is independent.

## 📋 Prerequisites

- Node.js (v18 or higher)
- Neo4j Database (v5.x or higher)
- npm or yarn

## 🛠️ Installation

1. **Install dependencies**
```bash
npm install
```

2. **Configure environment variables**

Copy `.env.example` to `.env` and update with your settings:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Neo4j Configuration
NEO4J_URI=neo4j://localhost:7687
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=your_password_here

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=your_refresh_token_secret_change_this_in_production
JWT_REFRESH_EXPIRES_IN=7d
```

3. **Start Neo4j Database**

Make sure Neo4j is running and accessible at the configured URI.

## 🏃 Running the Application

### Development Mode
```bash
npm run start:dev
```

### Production Mode
```bash
npm run build
npm run start:prod
```

### Debug Mode
```bash
npm run start:debug
```

The application will be available at:
- API: `http://localhost:3000`
- Swagger Documentation: `http://localhost:3000/api`

## 📚 API Endpoints

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login and receive JWT token

### Users
- `GET /users/profile` - Get current user profile (authenticated)
- `GET /users` - List all users (admin only)
- `GET /users/:id` - Get user by ID

### Books
- `POST /books` - Create book (admin only)
- `GET /books` - Get all books with pagination & search
- `GET /books/:id` - Get book by ID
- `PATCH /books/:id` - Update book (admin only)
- `DELETE /books/:id` - Delete book (admin only)
- `PUT /books/:bookId/category/:categoryId` - Assign category (admin only)

**Search Parameters**:
- `title`: Search by title
- `author`: Search by author
- `categoryId`: Filter by category
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

### Categories
- `POST /categories` - Create category (admin only)
- `GET /categories` - Get all categories
- `GET /categories/:id` - Get category by ID
- `GET /categories/:id/books` - Get books in category
- `PATCH /categories/:id` - Update category (admin only)
- `DELETE /categories/:id` - Delete category (admin only)

### Interactions (Authenticated Users)
- `POST /interactions/books/:bookId/react` - React to book (LIKES/HATES/LOVES)
- `DELETE /interactions/books/:bookId/react` - Remove reaction
- `POST /interactions/books/:bookId/favorite` - Add to favorites
- `DELETE /interactions/books/:bookId/favorite` - Remove from favorites
- `GET /interactions/my-reactions` - Get my reactions
- `GET /interactions/my-favorites` - Get my favorites
- `GET /interactions/books/:bookId/reactions-summary` - Get reaction counts
- `GET /interactions/books/:bookId/users-reacted?type=LIKES` - Get users who reacted
- `GET /interactions/books/:bookId/users-favorited` - Get users who favorited

### Recommendations
- `GET /recommendations/for-me` - Personalized recommendations (authenticated)
- `GET /recommendations/similar/:bookId` - Similar books
- `GET /recommendations/trending` - Trending books (last 30 days)
- `GET /recommendations/popular` - Popular books (all time)

**Query Parameters**:
- `limit`: Number of results (default: 10)

## 🔐 Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Getting a Token

1. Register a user:
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }'
```

2. Login to get token:
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }'
```

## 🎯 Recommendation Algorithms

### Personalized Recommendations
Uses collaborative filtering to find books loved/liked by users with similar taste. Excludes books the user has already interacted with.

**Algorithm**:
1. Find users who loved/liked the same books as you
2. Get books those similar users loved/liked
3. Score books based on interaction type (LOVES = 2 points, LIKES = 1 point)
4. Rank by score and number of similar users

### Similar Books
Recommends books similar to a specific book based on:
- Shared categories (5 points per shared category)
- Users who loved/liked both books (weighted by interaction type)

### Trending Books
Books with most interactions in the last 30 days.
Score: `LOVES × 3 + LIKES × 2 + FAVORITES × 1`

### Popular Books
Books with most interactions overall (all time).

## 🏗️ Project Structure

```
backend/
├── src/
│   ├── auth/                 # Authentication module
│   │   ├── dto/             # Login/Register DTOs
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.module.ts
│   │   ├── jwt.strategy.ts
│   │   └── jwt-auth.guard.ts
│   ├── books/               # Books module
│   │   ├── dto/
│   │   ├── entities/
│   │   ├── books.controller.ts
│   │   ├── books.service.ts
│   │   └── books.module.ts
│   ├── categories/          # Categories module
│   ├── interactions/        # User-book interactions
│   ├── recommendations/     # Recommendation algorithms
│   ├── users/              # User management
│   ├── neo4j/              # Neo4j service
│   │   ├── neo4j.service.ts
│   │   └── neo4j.module.ts
│   ├── common/             # Shared utilities
│   │   ├── decorators/
│   │   ├── guards/
│   │   └── types/
│   ├── app.module.ts
│   └── main.ts
├── .env
├── .env.example
├── package.json
├── tsconfig.json
└── nest-cli.json
```

## 🧪 Testing

To create an admin user for testing, you'll need to manually update a user's role in Neo4j:

```cypher
MATCH (u:User {username: "testuser"})
SET u.role = "ADMIN"
RETURN u
```

## 🔧 Database Constraints

The application automatically creates the following Neo4j constraints on startup:

- Unique User ID
- Unique User Email
- Unique User Username
- Unique Book ID
- Unique Category ID
- Unique Category Name

## 📊 Example Queries

### Get Recommendations
```bash
curl -X GET http://localhost:3000/recommendations/for-me?limit=5 \
  -H "Authorization: Bearer <your-token>"
```

### React to a Book
```bash
curl -X POST http://localhost:3000/interactions/books/<book-id>/react \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{"reactionType": "LOVES"}'
```

### Search Books
```bash
curl -X GET "http://localhost:3000/books?title=harry&page=1&limit=10"
```

## 🚨 Error Handling

The API returns appropriate HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict (duplicate resources)
- `500` - Internal Server Error

## 📝 License

ISC

## 👥 Support

For issues and questions, please check the Swagger documentation at `/api` when the server is running.
