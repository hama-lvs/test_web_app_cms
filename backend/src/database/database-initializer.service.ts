import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { createConnection } from 'mysql2/promise';

@Injectable()
export class DatabaseInitializerService implements OnModuleInit {
  constructor(
    private dataSource: DataSource,
    private configService: ConfigService,
  ) {}

  static async createDatabaseIfNotExists(): Promise<void> {
    const host = process.env.DB_HOST || 'localhost';
    const port = parseInt(process.env.DB_PORT || '3306');
    const username = process.env.DB_USERNAME || 'root';
    const password = process.env.DB_PASSWORD || '';
    const database = process.env.DB_NAME || 'edudom';

    try {
      console.log('Creating database if not exists...');

      // Connect to MySQL without specifying a database
      const connection = await createConnection({
        host,
        port,
        user: username,
        password: password || undefined,
      });

      try {
        // Create database if it doesn't exist
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
        console.log(`✅ Database '${database}' is ready`);
      } finally {
        await connection.end();
      }
    } catch (error: any) {
      console.error(`❌ Error initializing database:`, error.message);
      throw error;
    }
  }

  async onModuleInit() {
    // Schema synchronization is handled by TypeOrmModule.synchronize setting
    // No need to manually synchronize here
  }

  private async initializeDatabase(): Promise<void> {
    const host = this.configService.get('DB_HOST') || 'localhost';
    const port = this.configService.get('DB_PORT') || 3306;
    const username = this.configService.get('DB_USERNAME') || 'root';
    const password = this.configService.get('DB_PASSWORD') || '';
    const database = this.configService.get('DB_NAME') || 'edudom';

    try {
      console.log('Creating database if not exists...');

      // Connect to MySQL without specifying a database
      const connection = await createConnection({
        host,
        port,
        user: username,
        password: password || undefined,
      });

      try {
        // Create database if it doesn't exist
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
        console.log(`✅ Database '${database}' is ready`);
      } finally {
        await connection.end();
      }
    } catch (error) {
      console.error(`❌ Error initializing database:`, error.message);
      throw error;
    }
  }
}
