import { Injectable, NotFoundException } from '@nestjs/common';
import { Neo4jService } from '../neo4j/neo4j.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { SearchBooksDto } from './dto/search-books.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class BooksService {
  constructor(private neo4jService: Neo4jService) {}

  async create(createBookDto: CreateBookDto) {
    const { title, author, description, coverUrl, publishedYear, categoryId } =
      createBookDto;
    const bookId = uuidv4();

    let query = `
      CREATE (b:Book {
        id: $id,
        title: $title,
        author: $author,
        description: $description,
        coverUrl: $coverUrl,
        publishedYear: $publishedYear,
        createdAt: datetime()
      })
    `;

    const params: any = {
      id: bookId,
      title,
      author,
      description,
      coverUrl: coverUrl || null,
      publishedYear,
    };

    // If category is provided, create relationship
    if (categoryId) {
      query += `
        WITH b
        MATCH (c:Category {id: $categoryId})
        CREATE (b)-[:IN_CATEGORY]->(c)
      `;
      params.categoryId = categoryId;
    }

    query += `
      RETURN b.id as id, b.title as title, b.author as author, 
             b.description as description, b.coverUrl as coverUrl, 
             b.publishedYear as publishedYear, b.createdAt as createdAt
    `;

    const result = await this.neo4jService.write(query, params);
    return result[0];
  }

  async findAll(searchDto: SearchBooksDto) {
    const { q, title, author, categoryId, page = 1, limit = 10 } = searchDto;
    // Ensure these are integers
    const pageNum = Math.max(1, Math.floor(Number(page) || 1));
    const limitNum = Math.max(1, Math.floor(Number(limit) || 10));
    const skip = Math.floor((pageNum - 1) * limitNum);

    let whereConditions = [];
    const params: any = { skip, limit: limitNum };

    // If 'q' is provided, search both title and author
    if (q) {
      whereConditions.push('(toLower(b.title) CONTAINS toLower($q) OR toLower(b.author) CONTAINS toLower($q))');
      params.q = q;
    }

    if (title) {
      whereConditions.push('toLower(b.title) CONTAINS toLower($title)');
      params.title = title;
    }

    if (author) {
      whereConditions.push('toLower(b.author) CONTAINS toLower($author)');
      params.author = author;
    }

    let matchClause = 'MATCH (b:Book)';
    if (categoryId) {
      matchClause += '-[:IN_CATEGORY]->(c:Category {id: $categoryId})';
      params.categoryId = categoryId;
    }

    const whereClause =
      whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const query = `
      ${matchClause}
      ${whereClause}
      WITH b
      ORDER BY b.createdAt DESC
      SKIP toInteger($skip) LIMIT toInteger($limit)
      OPTIONAL MATCH (b)-[:IN_CATEGORY]->(cat:Category)
      OPTIONAL MATCH (u1:User)-[likes:LIKES]->(b)
      OPTIONAL MATCH (u2:User)-[hates:HATES]->(b)
      OPTIONAL MATCH (u3:User)-[loves:LOVES]->(b)
      OPTIONAL MATCH (u4:User)-[favs:FAVORITES]->(b)
      RETURN b.id as id, b.title as title, b.author as author, 
             b.description as description, b.coverUrl as coverUrl, 
             b.publishedYear as publishedYear, b.createdAt as createdAt,
             collect(DISTINCT {id: cat.id, name: cat.name}) as categories,
             count(DISTINCT likes) as likes,
             count(DISTINCT hates) as hates,
             count(DISTINCT loves) as loves,
             count(DISTINCT favs) as favorites
    `;

    const books = await this.neo4jService.read(query, params);

    // Convert Neo4j integers to JavaScript numbers
    const booksWithStats = books.map((book) => ({
      ...book,
      reactionStats: {
        likes: Number(book.likes || 0),
        hates: Number(book.hates || 0),
        loves: Number(book.loves || 0),
        favorites: Number(book.favorites || 0),
      },
    }));

    // Count total
    const countQuery = `
      ${matchClause}
      ${whereClause}
      RETURN count(b) as total
    `;
    const countResult = await this.neo4jService.read(countQuery, params);
    const total = Number(countResult[0]?.total || 0);

    return {
      data: booksWithStats,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };
  }

  async findOne(id: string) {
    const result = await this.neo4jService.read(
      `
      MATCH (b:Book {id: $id})
      OPTIONAL MATCH (b)-[:IN_CATEGORY]->(c:Category)
      OPTIONAL MATCH (u1:User)-[likes:LIKES]->(b)
      OPTIONAL MATCH (u2:User)-[hates:HATES]->(b)
      OPTIONAL MATCH (u3:User)-[loves:LOVES]->(b)
      OPTIONAL MATCH (u4:User)-[favs:FAVORITES]->(b)
      RETURN b.id as id, b.title as title, b.author as author, 
             b.description as description, b.coverUrl as coverUrl, 
             b.publishedYear as publishedYear, b.createdAt as createdAt,
             collect(DISTINCT {id: c.id, name: c.name}) as categories,
             count(DISTINCT likes) as likes,
             count(DISTINCT hates) as hates,
             count(DISTINCT loves) as loves,
             count(DISTINCT favs) as favorites
      `,
      { id },
    );

    if (result.length === 0) {
      throw new NotFoundException('Book not found');
    }

    const book = result[0];
    return {
      ...book,
      reactionStats: {
        likes: Number(book.likes || 0),
        hates: Number(book.hates || 0),
        loves: Number(book.loves || 0),
        favorites: Number(book.favorites || 0),
      },
    };
  }

  async update(id: string, updateBookDto: UpdateBookDto) {
    // Check if book exists
    await this.findOne(id);

    const updateFields = [];
    const params: any = { id };

    if (updateBookDto.title !== undefined) {
      updateFields.push('b.title = $title');
      params.title = updateBookDto.title;
    }
    if (updateBookDto.author !== undefined) {
      updateFields.push('b.author = $author');
      params.author = updateBookDto.author;
    }
    if (updateBookDto.description !== undefined) {
      updateFields.push('b.description = $description');
      params.description = updateBookDto.description;
    }
    if (updateBookDto.coverUrl !== undefined) {
      updateFields.push('b.coverUrl = $coverUrl');
      params.coverUrl = updateBookDto.coverUrl;
    }
    if (updateBookDto.publishedYear !== undefined) {
      updateFields.push('b.publishedYear = $publishedYear');
      params.publishedYear = updateBookDto.publishedYear;
    }

    if (updateFields.length === 0) {
      return this.findOne(id);
    }

    const query = `
      MATCH (b:Book {id: $id})
      SET ${updateFields.join(', ')}
      RETURN b.id as id, b.title as title, b.author as author, 
             b.description as description, b.coverUrl as coverUrl, 
             b.publishedYear as publishedYear, b.createdAt as createdAt
    `;

    const result = await this.neo4jService.write(query, params);
    return result[0];
  }

  async remove(id: string) {
    // Check if book exists
    await this.findOne(id);

    await this.neo4jService.write(
      `
      MATCH (b:Book {id: $id})
      DETACH DELETE b
      `,
      { id },
    );

    return { message: 'Book deleted successfully' };
  }

  async assignCategory(bookId: string, categoryId: string) {
    // Remove existing category relationships
    await this.neo4jService.write(
      `
      MATCH (b:Book {id: $bookId})-[r:IN_CATEGORY]->(:Category)
      DELETE r
      `,
      { bookId },
    );

    // Create new relationship
    const result = await this.neo4jService.write(
      `
      MATCH (b:Book {id: $bookId})
      MATCH (c:Category {id: $categoryId})
      CREATE (b)-[:IN_CATEGORY]->(c)
      RETURN b.id as bookId, c.id as categoryId, c.name as categoryName
      `,
      { bookId, categoryId },
    );

    if (result.length === 0) {
      throw new NotFoundException('Book or Category not found');
    }

    return result[0];
  }
}
