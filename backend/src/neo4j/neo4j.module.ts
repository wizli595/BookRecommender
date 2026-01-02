import { Module, Global, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Neo4jService } from './neo4j.service';

@Global()
@Module({
  providers: [
    {
      provide: 'NEO4J_DRIVER',
      useFactory: async (configService: ConfigService) => {
        const neo4j = require('neo4j-driver');
        const driver = neo4j.driver(
          configService.get<string>('NEO4J_URI'),
          neo4j.auth.basic(
            configService.get<string>('NEO4J_USERNAME'),
            configService.get<string>('NEO4J_PASSWORD'),
          ),
        );
        
        // Test connection
        try {
          await driver.verifyConnectivity();
          console.log('Neo4j connection established successfully');
        } catch (error) {
          console.error('Failed to connect to Neo4j:', error);
          throw error;
        }
        
        return driver;
      },
      inject: [ConfigService],
    },
    Neo4jService,
  ],
  exports: ['NEO4J_DRIVER', Neo4jService],
})
export class Neo4jModule implements OnModuleInit {
  constructor(private neo4jService: Neo4jService) {}

  async onModuleInit() {
    await this.neo4jService.createConstraints();
  }
}
