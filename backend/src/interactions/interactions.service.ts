import { Injectable, NotFoundException } from '@nestjs/common';
import { Neo4jService } from '../neo4j/neo4j.service';
import { ReactionType } from './types/reaction.enum';

@Injectable()
export class InteractionsService {
  constructor(private neo4jService: Neo4jService) {}

  async reactToBook(
    userId: string,
    bookId: string,
    reactionType: ReactionType,
  ) {
    // Verify book exists
    const bookCheck = await this.neo4jService.read(
      `MATCH (b:Book {id: $bookId}) RETURN b`,
      { bookId },
    );

    if (bookCheck.length === 0) {
      throw new NotFoundException('Book not found');
    }

    // Remove any existing reaction relationships (LIKES, HATES, LOVES)
    await this.neo4jService.write(
      `
      MATCH (u:User {id: $userId})-[r:LIKES|HATES|LOVES]->(b:Book {id: $bookId})
      DELETE r
      `,
      { userId, bookId },
    );

    // Create new reaction
    const result = await this.neo4jService.write(
      `
      MATCH (u:User {id: $userId})
      MATCH (b:Book {id: $bookId})
      CREATE (u)-[r:${reactionType} {at: datetime()}]->(b)
      RETURN b.id as bookId, b.title as bookTitle, type(r) as reactionType, r.at as reactedAt
      `,
      { userId, bookId },
    );

    return result[0];
  }

  async removeReaction(userId: string, bookId: string) {
    const result = await this.neo4jService.write(
      `
      MATCH (u:User {id: $userId})-[r:LIKES|HATES|LOVES]->(b:Book {id: $bookId})
      DELETE r
      RETURN count(r) as deleted
      `,
      { userId, bookId },
    );

    return {
      message:
        result[0]?.deleted > 0
          ? 'Reaction removed successfully'
          : 'No reaction found',
    };
  }

  async addFavorite(userId: string, bookId: string) {
    // Verify book exists
    const bookCheck = await this.neo4jService.read(
      `MATCH (b:Book {id: $bookId}) RETURN b`,
      { bookId },
    );

    if (bookCheck.length === 0) {
      throw new NotFoundException('Book not found');
    }

    // Check if already favorited
    const existing = await this.neo4jService.read(
      `
      MATCH (u:User {id: $userId})-[r:FAVORITES]->(b:Book {id: $bookId})
      RETURN r
      `,
      { userId, bookId },
    );

    if (existing.length > 0) {
      return { message: 'Book already in favorites' };
    }

    const result = await this.neo4jService.write(
      `
      MATCH (u:User {id: $userId})
      MATCH (b:Book {id: $bookId})
      CREATE (u)-[r:FAVORITES {at: datetime()}]->(b)
      RETURN b.id as bookId, b.title as bookTitle, r.at as favoritedAt
      `,
      { userId, bookId },
    );

    return result[0];
  }

  async removeFavorite(userId: string, bookId: string) {
    const result = await this.neo4jService.write(
      `
      MATCH (u:User {id: $userId})-[r:FAVORITES]->(b:Book {id: $bookId})
      DELETE r
      RETURN count(r) as deleted
      `,
      { userId, bookId },
    );

    return {
      message:
        result[0]?.deleted > 0
          ? 'Removed from favorites'
          : 'Book was not in favorites',
    };
  }

  async getMyReactions(userId: string) {
    const result = await this.neo4jService.read(
      `
      MATCH (u:User {id: $userId})-[r:LIKES|HATES|LOVES]->(b:Book)
      OPTIONAL MATCH (b)-[:IN_CATEGORY]->(c:Category)
      WITH b, r, collect({id: c.id, name: c.name}) as categories
      RETURN {
        id: b.id,
        title: b.title,
        author: b.author,
        description: b.description,
        coverUrl: b.coverUrl,
        publishedYear: b.publishedYear,
        categories: categories
      } as book, type(r) as reactionType, r.at as createdAt
      ORDER BY r.at DESC
      `,
      { userId },
    );

    return result;
  }

  async getMyFavorites(userId: string) {
    const result = await this.neo4jService.read(
      `
      MATCH (u:User {id: $userId})-[r:FAVORITES]->(b:Book)
      OPTIONAL MATCH (b)-[:IN_CATEGORY]->(c:Category)
      WITH b, r, collect({id: c.id, name: c.name}) as categories
      RETURN {
        id: b.id,
        title: b.title,
        author: b.author,
        description: b.description,
        coverUrl: b.coverUrl,
        publishedYear: b.publishedYear,
        categories: categories
      } as book
      ORDER BY r.at DESC
      `,
      { userId },
    );

    return result.map(record => record.book);
  }

  async getBookReactionsSummary(bookId: string) {
    const result = await this.neo4jService.read(
      `
      MATCH (b:Book {id: $bookId})
      OPTIONAL MATCH (u1:User)-[:LIKES]->(b)
      OPTIONAL MATCH (u2:User)-[:HATES]->(b)
      OPTIONAL MATCH (u3:User)-[:LOVES]->(b)
      OPTIONAL MATCH (u4:User)-[:FAVORITES]->(b)
      RETURN b.id as bookId,
             b.title as bookTitle,
             count(DISTINCT u1) as likesCount,
             count(DISTINCT u2) as hatesCount,
             count(DISTINCT u3) as lovesCount,
             count(DISTINCT u4) as favoritesCount
      `,
      { bookId },
    );

    if (result.length === 0) {
      throw new NotFoundException('Book not found');
    }

    return result[0];
  }

  async getUsersWhoReacted(bookId: string, reactionType: ReactionType) {
    const result = await this.neo4jService.read(
      `
      MATCH (u:User)-[r:${reactionType}]->(b:Book {id: $bookId})
      RETURN u.id as userId, u.username as username, r.at as reactedAt
      ORDER BY r.at DESC
      `,
      { bookId },
    );

    return result;
  }

  async getUsersWhoFavorited(bookId: string) {
    const result = await this.neo4jService.read(
      `
      MATCH (u:User)-[r:FAVORITES]->(b:Book {id: $bookId})
      RETURN u.id as userId, u.username as username, r.at as favoritedAt
      ORDER BY r.at DESC
      `,
      { bookId },
    );

    return result;
  }
}
