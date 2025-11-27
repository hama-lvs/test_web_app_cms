import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DatabaseInitializerService } from './database/database-initializer.service';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  // Initialize database before creating the app
  try {
    await DatabaseInitializerService.createDatabaseIfNotExists();
  } catch (error) {
    console.error('Failed to initialize database:', error.message);
    process.exit(1);
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  // Enable CORS
  app.enableCors({
    origin: 'http://localhost:4200',
    credentials: true,
  });
  
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
