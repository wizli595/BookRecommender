import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { Neo4jService } from '../neo4j/neo4j.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CategoriesService {
  constructor(private neo4jService: Neo4jService) {}

  async create(createCategoryDto: CreateCategoryDto) {
    const { name } = createCategoryDto;

    // Check if category already exists
    const existing = await this.neo4jService.read(
      `
      MATCH (c:Category {name: $name})
      RETURN c
      `,
      { name },
    );

    if (existing.length > 0) {
      throw new ConflictException('Category with this name already exists');
    }

    const categoryId = uuidv4();
    const result = await this.neo4jService.write(
      `
      CREATE (c:Category {
        id: $id,
        name: $name
      })
      RETURN c.id as id, c.name as name
      `,
      { id: categoryId, name },
    );

    return result[0];
  }

  async findAll() {
    const result = await this.neo4jService.read(
      `
      MATCH (c:Category)
      OPTIONAL MATCH (b:Book)-[:IN_CATEGORY]->(c)
      RETURN c.id as id, c.name as name, count(b) as booksCount
      ORDER BY c.name
      `,
    );
    return result;
  }

  async findOne(id: string) {
    const result = await this.neo4jService.read(
      `
      MATCH (c:Category {id: $id})
      OPTIONAL MATCH (b:Book)-[:IN_CATEGORY]->(c)
      RETURN c.id as id, c.name as name, count(b) as booksCount
      `,
      { id },
    );

    if (result.length === 0) {
      throw new NotFoundException('Category not found');
    }

    return result[0];
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto) {
    // Check if category exists
    await this.findOne(id);

    const { name } = updateCategoryDto;

    // Check if new name conflicts with existing category
    const existing = await this.neo4jService.read(
      `
      MATCH (c:Category {name: $name})
      WHERE c.id <> $id
      RETURN c
      `,
      { name, id },
    );

    if (existing.length > 0) {
      throw new ConflictException('Category with this name already exists');
    }

    const result = await this.neo4jService.write(
      `
      MATCH (c:Category {id: $id})
      SET c.name = $name
      RETURN c.id as id, c.name as name
      `,
      { id, name },
    );

    return result[0];
  }

  async remove(id: string) {
    // Check if category exists
    await this.findOne(id);

    // Delete category and its relationships
    await this.neo4jService.write(
      `
      MATCH (c:Category {id: $id})
      DETACH DELETE c
      `,
      { id },
    );

    return { message: 'Category deleted successfully' };
  }

  async getBooksInCategory(id: string) {
    const result = await this.neo4jService.read(
      `
      MATCH (c:Category {id: $id})
      MATCH (b:Book)-[:IN_CATEGORY]->(c)
      RETURN b.id as id, b.title as title, b.author as author, 
             b.description as description, b.coverUrl as coverUrl, 
             b.publishedYear as publishedYear, b.createdAt as createdAt
      ORDER BY b.createdAt DESC
      `,
      { id },
    );

    return result;
  }
}
