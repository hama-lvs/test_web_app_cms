import { Module } from '@nestjs/common';
import { DatabaseInitializerService } from './database-initializer.service';

@Module({
  providers: [DatabaseInitializerService],
  exports: [DatabaseInitializerService],
})
export class DatabaseModule {}
