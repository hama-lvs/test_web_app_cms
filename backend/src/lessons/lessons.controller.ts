import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
  Req,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import type { Express } from 'express';
import type { Multer } from 'multer';
import { LessonsService } from './lessons.service';
import { Lesson } from './schemas/lesson.schema';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CreateLessonDto } from './dto/create-lesson.dto';

@Controller('lessons')
export class LessonsController {
  constructor(private lessonsService: LessonsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'conceptualMapImage', maxCount: 1 },
        { name: 'textualReminderImage', maxCount: 1 },
        { name: 'reminderVideo', maxCount: 1 },
        { name: 'exerciseImages', maxCount: 10 },
      ],
      {
        limits: {
          fileSize: 10 * 1024 * 1024, // 10MB per file
        },
        fileFilter: (req, file, cb) => {
          if (!file.originalname.match(/\.(jpg|jpeg|png|gif|mp4|avi|mov)$/)) {
            return cb(new BadRequestException('Only image and video files are allowed!'), false);
          }
          cb(null, true);
        },
      },
    ),
  )
  async create(
    @Req() req: any,
    @UploadedFiles() files: { [key: string]: Multer.File[] },
  ): Promise<Lesson> {
    try {
      // Get user from JWT token
      const user = req.user;
      if (!user) {
        throw new BadRequestException('User not authenticated');
      }

      // Extract form fields from the multipart request
      const lessonData: Partial<Lesson> = {
        lessonName: req.body.lessonName || '',
        level: req.body.level || '',
        subject: req.body.subject || '',
        chapter: req.body.chapter || '',
        createdBy: user,
      };

      // Validate required fields
      if (!lessonData.lessonName || !lessonData.level || !lessonData.subject || !lessonData.chapter) {
        throw new BadRequestException('Missing required fields: lessonName, level, subject, chapter');
      }

      console.log('Files received:', files ? Object.keys(files) : 'none');

      // Map uploaded files to lesson data (store as BLOB)
      if (files) {
        if (files.conceptualMapImage && files.conceptualMapImage.length > 0) {
          console.log('Saving conceptualMapImage, size:', files.conceptualMapImage[0].size);
          lessonData.conceptualMapImage = files.conceptualMapImage[0].buffer;
        }
        if (files.textualReminderImage && files.textualReminderImage.length > 0) {
          console.log('Saving textualReminderImage, size:', files.textualReminderImage[0].size);
          lessonData.textualReminderImage = files.textualReminderImage[0].buffer;
        }
        if (files.reminderVideo && files.reminderVideo.length > 0) {
          console.log('Saving reminderVideo, size:', files.reminderVideo[0].size);
          lessonData.reminderVideo = files.reminderVideo[0].buffer;
        }
        if (files.exerciseImages && files.exerciseImages.length > 0) {
          console.log('Saving exerciseImages, count:', files.exerciseImages.length);
          lessonData.exerciseImages = JSON.stringify(
            files.exerciseImages.map((file) => ({
              buffer: file.buffer.toString('base64'),
              originalname: file.originalname,
            })),
          );
        }
      }

      console.log('Creating lesson with data:', { ...lessonData, conceptualMapImage: lessonData.conceptualMapImage ? 'Buffer' : undefined });
      return await this.lessonsService.create(lessonData);
    } catch (error) {
      console.error('Error in create lesson:', error);
      throw error;
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll(): Promise<Lesson[]> {
    console.log('GET /lessons called');
    const lessons = await this.lessonsService.findAll();
    console.log('Lessons found:', lessons.length);
    return lessons;
  }

  @UseGuards(JwtAuthGuard)
  @Get('search')
  async search(
    @Query('level') level?: string,
    @Query('subject') subject?: string,
  ): Promise<Lesson[]> {
    if (level && subject) {
      return this.lessonsService.findByLevelAndSubject(level, subject);
    }
    if (level) {
      return this.lessonsService.findByLevel(level);
    }
    if (subject) {
      return this.lessonsService.findBySubject(subject);
    }
    return this.lessonsService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async findById(@Param('id') id: string): Promise<any> {
    console.log('Finding lesson with ID:', id);
    
    const lesson = await this.lessonsService.findById(id);
    
    if (!lesson) {
      console.log('Lesson not found');
      return null;
    }

    console.log('Lesson found, preparing response...');

    try {
      // Return lesson with basic info and buffer data
      // Frontend will handle conversion if needed
      const lessonData: any = {
        id: lesson.id,
        lessonName: lesson.lessonName,
        level: lesson.level,
        subject: lesson.subject,
        chapter: lesson.chapter,
        createdAt: lesson.createdAt,
        updatedAt: lesson.updatedAt,
        createdBy: lesson.createdBy || null,
        conceptualMapImage: lesson.conceptualMapImage || null,
        textualReminderImage: lesson.textualReminderImage || null,
        reminderVideo: lesson.reminderVideo || null,
        exerciseImages: lesson.exerciseImages || '[]',
      };

      console.log('Lesson data prepared successfully');
      return lessonData;
    } catch (error) {
      console.error('Error in findById:', error);
      return lesson;
    }
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() lessonData: Partial<Lesson>,
  ): Promise<Lesson | null> {
    return this.lessonsService.update(id, lessonData);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async delete(@Param('id') id: string): Promise<{ message: string }> {
    await this.lessonsService.delete(id);
    return { message: 'Lesson deleted successfully' };
  }
}
