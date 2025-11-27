import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lesson } from './schemas/lesson.schema';

@Injectable()
export class LessonsService {
  constructor(
    @InjectRepository(Lesson)
    private lessonsRepository: Repository<Lesson>,
  ) {}

  async create(lessonData: Partial<Lesson>): Promise<Lesson> {
    const lesson = this.lessonsRepository.create(lessonData);
    return this.lessonsRepository.save(lesson);
  }

  async findAll(): Promise<Lesson[]> {
    return this.lessonsRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Lesson | null> {
    return this.lessonsRepository.findOne({ where: { id } });
  }

  async findBySubject(subject: string): Promise<Lesson[]> {
    return this.lessonsRepository.find({
      where: { subject },
      order: { createdAt: 'DESC' },
    });
  }

  async findByLevel(level: string): Promise<Lesson[]> {
    return this.lessonsRepository.find({
      where: { level },
      order: { createdAt: 'DESC' },
    });
  }

  async findByLevelAndSubject(level: string, subject: string): Promise<Lesson[]> {
    return this.lessonsRepository.find({
      where: { level, subject },
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, lessonData: Partial<Lesson>): Promise<Lesson | null> {
    await this.lessonsRepository.update(id, lessonData);
    return this.lessonsRepository.findOne({ where: { id } });
  }

  async delete(id: string): Promise<void> {
    await this.lessonsRepository.delete(id);
  }
}
