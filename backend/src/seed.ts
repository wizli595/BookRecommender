import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Neo4jService } from './neo4j/neo4j.service';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const neo4jService = app.get(Neo4jService);

  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data (optional - uncomment if needed)
    // await neo4jService.write('MATCH (n) DETACH DELETE n');
    // console.log('✅ Cleared existing data');

    // Create Admin User
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminId = uuidv4();
    await neo4jService.write(
      `
      CREATE (u:User {
        id: $id,
        username: $username,
        email: $email,
        passwordHash: $passwordHash,
        role: $role,
        createdAt: datetime()
      })
      `,
      {
        id: adminId,
        username: 'admin',
        email: 'admin@example.com',
        passwordHash: adminPassword,
        role: 'ADMIN',
      },
    );
    console.log('✅ Created admin user (username: admin, password: admin123)');

    // Create Regular Users
    const users = [
      { username: 'alice', email: 'alice@example.com' },
      { username: 'bob', email: 'bob@example.com' },
      { username: 'charlie', email: 'charlie@example.com' },
    ];

    const userIds = [];
    for (const user of users) {
      const userId = uuidv4();
      userIds.push(userId);
      const password = await bcrypt.hash('password123', 10);
      await neo4jService.write(
        `
        CREATE (u:User {
          id: $id,
          username: $username,
          email: $email,
          passwordHash: $passwordHash,
          role: 'USER',
          createdAt: datetime()
        })
        `,
        {
          id: userId,
          username: user.username,
          email: user.email,
          passwordHash: password,
        },
      );
    }
    console.log(`✅ Created ${users.length} regular users`);

    // Create Categories
    const categories = [
      { name: 'Fiction' },
      { name: 'Science Fiction' },
      { name: 'Fantasy' },
      { name: 'Mystery' },
      { name: 'Romance' },
      { name: 'Non-Fiction' },
      { name: 'Biography' },
    ];

    const categoryIds = [];
    for (const category of categories) {
      const categoryId = uuidv4();
      categoryIds.push(categoryId);
      await neo4jService.write(
        `
        CREATE (c:Category {
          id: $id,
          name: $name
        })
        `,
        { id: categoryId, name: category.name },
      );
    }
    console.log(`✅ Created ${categories.length} categories`);

    // Create Books
    const books = [
      {
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        description: 'A classic American novel set in the Jazz Age',
        publishedYear: 1925,
        categoryIdx: 0,
      },
      {
        title: 'Dune',
        author: 'Frank Herbert',
        description: 'Epic science fiction novel about desert planet Arrakis',
        publishedYear: 1965,
        categoryIdx: 1,
      },
      {
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien',
        description: 'Fantasy adventure of Bilbo Baggins',
        publishedYear: 1937,
        categoryIdx: 2,
      },
      {
        title: 'Harry Potter and the Philosopher\'s Stone',
        author: 'J.K. Rowling',
        description: 'First book in the magical Harry Potter series',
        publishedYear: 1997,
        categoryIdx: 2,
      },
      {
        title: 'The Da Vinci Code',
        author: 'Dan Brown',
        description: 'Mystery thriller involving secret societies',
        publishedYear: 2003,
        categoryIdx: 3,
      },
      {
        title: '1984',
        author: 'George Orwell',
        description: 'Dystopian novel about totalitarian surveillance',
        publishedYear: 1949,
        categoryIdx: 1,
      },
      {
        title: 'Pride and Prejudice',
        author: 'Jane Austen',
        description: 'Classic romance novel',
        publishedYear: 1813,
        categoryIdx: 4,
      },
      {
        title: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        description: 'Novel about racial injustice in the American South',
        publishedYear: 1960,
        categoryIdx: 0,
      },
    ];

    const bookIds = [];
    for (const book of books) {
      const bookId = uuidv4();
      bookIds.push(bookId);
      await neo4jService.write(
        `
        CREATE (b:Book {
          id: $id,
          title: $title,
          author: $author,
          description: $description,
          coverUrl: null,
          publishedYear: $publishedYear,
          createdAt: datetime()
        })
        WITH b
        MATCH (c:Category {id: $categoryId})
        CREATE (b)-[:IN_CATEGORY]->(c)
        `,
        {
          id: bookId,
          title: book.title,
          author: book.author,
          description: book.description,
          publishedYear: book.publishedYear,
          categoryId: categoryIds[book.categoryIdx],
        },
      );
    }
    console.log(`✅ Created ${books.length} books`);

    // Create Interactions
    // Alice loves fantasy books
    await neo4jService.write(
      `
      MATCH (u:User {username: 'alice'})
      MATCH (b1:Book {title: 'The Hobbit'})
      MATCH (b2:Book {title: "Harry Potter and the Philosopher's Stone"})
      CREATE (u)-[:LOVES {at: datetime()}]->(b1)
      CREATE (u)-[:LOVES {at: datetime()}]->(b2)
      CREATE (u)-[:FAVORITES {at: datetime()}]->(b1)
      `,
    );

    // Bob likes sci-fi
    await neo4jService.write(
      `
      MATCH (u:User {username: 'bob'})
      MATCH (b1:Book {title: 'Dune'})
      MATCH (b2:Book {title: '1984'})
      CREATE (u)-[:LOVES {at: datetime()}]->(b1)
      CREATE (u)-[:LIKES {at: datetime()}]->(b2)
      CREATE (u)-[:FAVORITES {at: datetime()}]->(b1)
      `,
    );

    // Charlie loves classics
    await neo4jService.write(
      `
      MATCH (u:User {username: 'charlie'})
      MATCH (b1:Book {title: 'The Great Gatsby'})
      MATCH (b2:Book {title: 'Pride and Prejudice'})
      MATCH (b3:Book {title: 'To Kill a Mockingbird'})
      CREATE (u)-[:LOVES {at: datetime()}]->(b1)
      CREATE (u)-[:LIKES {at: datetime()}]->(b2)
      CREATE (u)-[:LIKES {at: datetime()}]->(b3)
      `,
    );

    console.log('✅ Created user interactions');

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📝 Test Credentials:');
    console.log('   Admin: username=admin, password=admin123');
    console.log('   User: username=alice, password=password123');
    console.log('   User: username=bob, password=password123');
    console.log('   User: username=charlie, password=password123');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await app.close();
  }
}

seed();
