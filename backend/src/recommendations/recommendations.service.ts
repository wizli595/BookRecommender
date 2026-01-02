import { Injectable } from '@nestjs/common';
import { Neo4jService } from '../neo4j/neo4j.service';

@Injectable()
export class RecommendationsService {
  constructor(private neo4jService: Neo4jService) {}

  async getRecommendationsForUser(userId: string, page: number = 1, limit: number = 12) {
    // Ensure proper integer conversion
    const pageNum = Math.max(1, Math.floor(page));
    const limitNum = Math.max(1, Math.floor(limit));
    const skip = Math.floor((pageNum - 1) * limitNum);

    // Collaborative filtering: Find books loved/liked by users with similar taste
    // Exclude books the user already reacted to or favorited
    const result = await this.neo4jService.read(
      `
      // Find users with similar taste (who loved/liked books that this user also loved/liked)
      MATCH (u:User {id: $userId})-[myReaction:LOVES|LIKES]->(commonBook:Book)
      MATCH (similarUser:User)-[theirReaction:LOVES|LIKES]->(commonBook)
      WHERE u <> similarUser
      
      // Find books that similar users loved/liked but this user hasn't interacted with
      WITH u, similarUser, count(DISTINCT commonBook) as commonBooksCount
      ORDER BY commonBooksCount DESC
      LIMIT 50
      
      MATCH (similarUser)-[rec:LOVES|LIKES]->(recommendedBook:Book)
      WHERE NOT EXISTS {
        MATCH (u)-[:LOVES|LIKES|HATES|FAVORITES]->(recommendedBook)
      }
      
      // Calculate recommendation score
      WITH recommendedBook, 
           sum(CASE WHEN type(rec) = 'LOVES' THEN 2 ELSE 1 END) as score,
           count(DISTINCT similarUser) as similarUsersCount
      
      // Get book details with categories
      OPTIONAL MATCH (recommendedBook)-[:IN_CATEGORY]->(cat:Category)
      
      WITH count(recommendedBook) as total, recommendedBook, score, similarUsersCount, cat
      ORDER BY score DESC, similarUsersCount DESC
      
      RETURN recommendedBook.id as id,
             recommendedBook.title as title,
             recommendedBook.author as author,
             recommendedBook.description as description,
             recommendedBook.coverUrl as coverUrl,
             recommendedBook.publishedYear as publishedYear,
             score,
             similarUsersCount,
             collect(DISTINCT {id: cat.id, name: cat.name}) as categories,
             total
      ORDER BY score DESC, similarUsersCount DESC
      SKIP toInteger($skip)
      LIMIT toInteger($limit)
      `,
      { userId, skip, limit: limitNum },
    );

    // Get total count
    const countResult = await this.neo4jService.read(
      `
      MATCH (u:User {id: $userId})-[myReaction:LOVES|LIKES]->(commonBook:Book)
      MATCH (similarUser:User)-[theirReaction:LOVES|LIKES]->(commonBook)
      WHERE u <> similarUser
      
      WITH u, similarUser, count(DISTINCT commonBook) as commonBooksCount
      ORDER BY commonBooksCount DESC
      LIMIT 50
      
      MATCH (similarUser)-[rec:LOVES|LIKES]->(recommendedBook:Book)
      WHERE NOT EXISTS {
        MATCH (u)-[:LOVES|LIKES|HATES|FAVORITES]->(recommendedBook)
      }
      RETURN count(DISTINCT recommendedBook) as total
      `,
      { userId },
    );

    const total = countResult.length > 0 ? Number(countResult[0].total) : 0;
    const totalPages = Math.ceil(total / limitNum);

    return {
      data: result,
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
    };
  }

  async getSimilarBooks(bookId: string, page: number = 1, limit: number = 12) {
    // Ensure proper integer conversion
    const pageNum = Math.max(1, Math.floor(page));
    const limitNum = Math.max(1, Math.floor(limit));
    const skip = Math.floor((pageNum - 1) * limitNum);

    // Find similar books based on:
    // 1. Shared category
    // 2. Users who loved/liked both books
    const result = await this.neo4jService.read(
      `
      MATCH (targetBook:Book {id: $bookId})
      
      // Find books in the same category
      OPTIONAL MATCH (targetBook)-[:IN_CATEGORY]->(cat:Category)<-[:IN_CATEGORY]-(similarBook:Book)
      WHERE targetBook <> similarBook
      
      // Count users who loved/liked both books
      OPTIONAL MATCH (u:User)-[r1:LOVES|LIKES]->(targetBook)
      OPTIONAL MATCH (u)-[r2:LOVES|LIKES]->(similarBook)
      
      WITH similarBook,
           count(DISTINCT cat) as sharedCategories,
           count(DISTINCT u) as sharedUsers,
           sum(CASE 
             WHEN type(r1) = 'LOVES' AND type(r2) = 'LOVES' THEN 4
             WHEN type(r1) = 'LOVES' OR type(r2) = 'LOVES' THEN 2
             ELSE 1
           END) as interactionScore
      WHERE similarBook IS NOT NULL
      
      // Calculate similarity score
      WITH similarBook,
           (sharedCategories * 5 + interactionScore) as similarityScore
      ORDER BY similarityScore DESC
      
      WITH count(similarBook) as total, similarBook, similarityScore
      
      // Get full book details with pagination
      OPTIONAL MATCH (similarBook)-[:IN_CATEGORY]->(category:Category)
      OPTIONAL MATCH (:User)-[likes:LIKES]->(similarBook)
      OPTIONAL MATCH (:User)-[loves:LOVES]->(similarBook)
      
      RETURN similarBook.id as id,
             similarBook.title as title,
             similarBook.author as author,
             similarBook.description as description,
             similarBook.coverUrl as coverUrl,
             similarBook.publishedYear as publishedYear,
             similarityScore,
             count(DISTINCT likes) as likesCount,
             count(DISTINCT loves) as lovesCount,
             collect(DISTINCT {id: category.id, name: category.name}) as categories,
             total
      ORDER BY similarityScore DESC
      SKIP toInteger($skip)
      LIMIT toInteger($limit)
      `,
      { bookId, skip, limit: limitNum },
    );

    // Get total count separately
    const countResult = await this.neo4jService.read(
      `
      MATCH (targetBook:Book {id: $bookId})
      OPTIONAL MATCH (targetBook)-[:IN_CATEGORY]->(cat:Category)<-[:IN_CATEGORY]-(similarBook:Book)
      WHERE targetBook <> similarBook
      RETURN count(DISTINCT similarBook) as total
      `,
      { bookId },
    );

    const total = countResult.length > 0 ? Number(countResult[0].total) : 0;
    const totalPages = Math.ceil(total / limitNum);

    return {
      data: result,
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
    };
  }

  async getTrendingBooks(page: number = 1, limit: number = 12) {
    // Ensure proper integer conversion
    const pageNum = Math.max(1, Math.floor(page));
    const limitNum = Math.max(1, Math.floor(limit));
    const skip = Math.floor((pageNum - 1) * limitNum);

    // Get books with most interactions in the last 30 days
    const result = await this.neo4jService.read(
      `
      MATCH (b:Book)
      OPTIONAL MATCH (u1:User)-[likes:LIKES]->(b)
      WHERE likes.at > datetime() - duration({days: 30})
      OPTIONAL MATCH (u2:User)-[loves:LOVES]->(b)
      WHERE loves.at > datetime() - duration({days: 30})
      OPTIONAL MATCH (u3:User)-[fav:FAVORITES]->(b)
      WHERE fav.at > datetime() - duration({days: 30})
      
      WITH b,
           count(DISTINCT likes) as recentLikes,
           count(DISTINCT loves) as recentLoves,
           count(DISTINCT fav) as recentFavorites,
           (count(DISTINCT loves) * 3 + count(DISTINCT likes) * 2 + count(DISTINCT fav)) as trendingScore
      WHERE trendingScore > 0
      
      OPTIONAL MATCH (b)-[:IN_CATEGORY]->(cat:Category)
      
      WITH count(b) as total, b, recentLikes, recentLoves, recentFavorites, trendingScore, cat
      ORDER BY trendingScore DESC
      
      RETURN b.id as id,
             b.title as title,
             b.author as author,
             b.description as description,
             b.coverUrl as coverUrl,
             b.publishedYear as publishedYear,
             recentLikes,
             recentLoves,
             recentFavorites,
             trendingScore,
             collect(DISTINCT {id: cat.id, name: cat.name}) as categories,
             total
      ORDER BY trendingScore DESC
      SKIP toInteger($skip)
      LIMIT toInteger($limit)
      `,
      { skip, limit: limitNum },
    );

    // Get total count
    const countResult = await this.neo4jService.read(
      `
      MATCH (b:Book)
      OPTIONAL MATCH (u1:User)-[likes:LIKES]->(b)
      WHERE likes.at > datetime() - duration({days: 30})
      OPTIONAL MATCH (u2:User)-[loves:LOVES]->(b)
      WHERE loves.at > datetime() - duration({days: 30})
      OPTIONAL MATCH (u3:User)-[fav:FAVORITES]->(b)
      WHERE fav.at > datetime() - duration({days: 30})
      
      WITH b, (count(DISTINCT loves) * 3 + count(DISTINCT likes) * 2 + count(DISTINCT fav)) as trendingScore
      WHERE trendingScore > 0
      RETURN count(b) as total
      `,
    );

    const total = countResult.length > 0 ? Number(countResult[0].total) : 0;
    const totalPages = Math.ceil(total / limitNum);

    return {
      data: result,
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
    };
  }

  async getPopularBooks(page: number = 1, limit: number = 12) {
    // Ensure proper integer conversion
    const pageNum = Math.max(1, Math.floor(page));
    const limitNum = Math.max(1, Math.floor(limit));
    const skip = Math.floor((pageNum - 1) * limitNum);

    // Get books with most positive interactions overall
    const result = await this.neo4jService.read(
      `
      MATCH (b:Book)
      OPTIONAL MATCH (u1:User)-[:LIKES]->(b)
      OPTIONAL MATCH (u2:User)-[:LOVES]->(b)
      OPTIONAL MATCH (u3:User)-[:FAVORITES]->(b)
      
      WITH b,
           count(DISTINCT u1) as likesCount,
           count(DISTINCT u2) as lovesCount,
           count(DISTINCT u3) as favoritesCount,
           (count(DISTINCT u2) * 3 + count(DISTINCT u1) * 2 + count(DISTINCT u3)) as popularityScore
      WHERE popularityScore > 0
      
      OPTIONAL MATCH (b)-[:IN_CATEGORY]->(cat:Category)
      
      WITH count(b) as total, b, likesCount, lovesCount, favoritesCount, popularityScore, cat
      ORDER BY popularityScore DESC
      
      RETURN b.id as id,
             b.title as title,
             b.author as author,
             b.description as description,
             b.coverUrl as coverUrl,
             b.publishedYear as publishedYear,
             likesCount,
             lovesCount,
             favoritesCount,
             popularityScore,
             collect(DISTINCT {id: cat.id, name: cat.name}) as categories,
             total
      ORDER BY popularityScore DESC
      SKIP toInteger($skip)
      LIMIT toInteger($limit)
      `,
      { skip, limit: limitNum },
    );

    // Get total count
    const countResult = await this.neo4jService.read(
      `
      MATCH (b:Book)
      OPTIONAL MATCH (u1:User)-[:LIKES]->(b)
      OPTIONAL MATCH (u2:User)-[:LOVES]->(b)
      OPTIONAL MATCH (u3:User)-[:FAVORITES]->(b)
      
      WITH b, (count(DISTINCT u2) * 3 + count(DISTINCT u1) * 2 + count(DISTINCT u3)) as popularityScore
      WHERE popularityScore > 0
      RETURN count(b) as total
      `,
    );

    const total = countResult.length > 0 ? Number(countResult[0].total) : 0;
    const totalPages = Math.ceil(total / limitNum);

    return {
      data: result,
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
    };
  }
}
