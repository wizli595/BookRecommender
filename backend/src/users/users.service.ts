import { Injectable } from '@nestjs/common';
import { Neo4jService } from '../neo4j/neo4j.service';

@Injectable()
export class UsersService {
  constructor(private neo4jService: Neo4jService) {}

  async findAll() {
    const result = await this.neo4jService.read(
      `
      MATCH (u:User)
      RETURN u.id as id, u.username as username, u.email as email, u.role as role, u.createdAt as createdAt
      ORDER BY u.createdAt DESC
      `,
    );
    return result;
  }

  async findOne(id: string) {
    const result = await this.neo4jService.read(
      `
      MATCH (u:User {id: $id})
      RETURN u.id as id, u.username as username, u.email as email, u.role as role, u.createdAt as createdAt
      `,
      { id },
    );
    return result[0] || null;
  }

  async findByUsername(username: string) {
    const result = await this.neo4jService.read(
      `
      MATCH (u:User {username: $username})
      RETURN u.id as id, u.username as username, u.email as email, u.role as role, u.createdAt as createdAt
      `,
      { username },
    );
    return result[0] || null;
  }

  async getProfile(userId: string) {
    const result = await this.neo4jService.read(
      `
      MATCH (u:User {id: $userId})
      OPTIONAL MATCH (u)-[likes:LIKES]->(b1:Book)
      OPTIONAL MATCH (u)-[loves:LOVES]->(b2:Book)
      OPTIONAL MATCH (u)-[hates:HATES]->(b3:Book)
      OPTIONAL MATCH (u)-[favorites:FAVORITES]->(b4:Book)
      RETURN u.id as id, 
             u.username as username, 
             u.email as email, 
             u.role as role, 
             u.createdAt as createdAt,
             count(DISTINCT likes) as likesCount,
             count(DISTINCT loves) as lovesCount,
             count(DISTINCT hates) as hatesCount,
             count(DISTINCT favorites) as favoritesCount
      `,
      { userId },
    );
    return result[0] || null;
  }
}
