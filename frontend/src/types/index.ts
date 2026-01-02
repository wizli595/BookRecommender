// Auth
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  id: string;
  username: string;
  email: string;
  role: 'USER' | 'ADMIN';
  token: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

// Books
export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  description: string;
  coverUrl: string;
  publishedYear: number;
  rating: number;
  categoryIds: string[];
  categories?: Category[];
  reactionStats?: ReactionStats;
  isLiked?: boolean;
  isHated?: boolean;
  isLoved?: boolean;
  isFavorited?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BooksResponse {
  data: Book[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateBookRequest {
  title: string;
  author: string;
  isbn: string;
  description: string;
  coverUrl: string;
  publishedYear: number;
  categoryIds: string[];
}

export interface UpdateBookRequest {
  title?: string;
  author?: string;
  isbn?: string;
  description?: string;
  coverUrl?: string;
  publishedYear?: number;
  categoryIds?: string[];
}

// Categories
export interface Category {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryRequest {
  name: string;
  description: string;
}

// Reactions
export interface ReactionStats {
  likes: number;
  hates: number;
  loves: number;
  favorites: number;
}

export interface ReactionResponse {
  message: string;
}

export interface UserWhoReacted {
  userId: string;
  username: string;
  email: string;
}

// Recommendations
export interface RecommendationResponse {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  description: string;
  publishedYear: number;
  categories?: Category[];
  score?: number;
  likesCount?: number;
  lovesCount?: number;
  recentLikes?: number;
  recentLoves?: number;
  recentFavorites?: number;
  trendingScore?: number;
  popularityScore?: number;
  similarityScore?: number;
}

export interface RecommendationsResponse {
  data: RecommendationResponse[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Pagination
export interface PaginationParams {
  page?: number;
  limit?: number;
}

// Common Response
export interface ApiError {
  statusCode: number;
  message: string;
  error: string;
}
