import { Injectable, Inject, OnModuleDestroy } from '@nestjs/common';
import { Driver, Session, Transaction } from 'neo4j-driver';

@Injectable()
export class Neo4jService implements OnModuleDestroy {
  constructor(@Inject('NEO4J_DRIVER') private readonly driver: Driver) {}

  getSession(): Session {
    return this.driver.session();
  }

  async read(cypher: string, params?: any): Promise<any[]> {
    const session = this.getSession();
    try {
      const result = await session.executeRead((tx) =>
        tx.run(cypher, params),
      );
      return result.records.map((record) => record.toObject());
    } finally {
      await session.close();
    }
  }

  async write(cypher: string, params?: any): Promise<any[]> {
    const session = this.getSession();
    try {
      const result = await session.executeWrite((tx) =>
        tx.run(cypher, params),
      );
      return result.records.map((record) => record.toObject());
    } finally {
      await session.close();
    }
  }

  async createConstraints(): Promise<void> {
    const session = this.getSession();
    try {
      // User constraints
      await session.run(`
        CREATE CONSTRAINT user_id_unique IF NOT EXISTS
        FOR (u:User) REQUIRE u.id IS UNIQUE
      `);
      
      await session.run(`
        CREATE CONSTRAINT user_email_unique IF NOT EXISTS
        FOR (u:User) REQUIRE u.email IS UNIQUE
      `);
      
      await session.run(`
        CREATE CONSTRAINT user_username_unique IF NOT EXISTS
        FOR (u:User) REQUIRE u.username IS UNIQUE
      `);

      // Book constraints
      await session.run(`
        CREATE CONSTRAINT book_id_unique IF NOT EXISTS
        FOR (b:Book) REQUIRE b.id IS UNIQUE
      `);

      // Category constraints
      await session.run(`
        CREATE CONSTRAINT category_id_unique IF NOT EXISTS
        FOR (c:Category) REQUIRE c.id IS UNIQUE
      `);
      
      await session.run(`
        CREATE CONSTRAINT category_name_unique IF NOT EXISTS
        FOR (c:Category) REQUIRE c.name IS UNIQUE
      `);

      console.log('Database constraints created successfully');
    } catch (error) {
      console.error('Error creating constraints:', error);
    } finally {
      await session.close();
    }
  }

  async onModuleDestroy() {
    await this.driver.close();
  }
}
