import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/schemas/user.schema';

@Entity('lessons')
export class Lesson {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  lessonName: string;

  @Column({ type: 'varchar', length: 50 })
  level: string;

  @Column({ type: 'varchar', length: 100 })
  subject: string;

  @Column({ type: 'varchar', length: 50 })
  chapter: string;

  @Column({ type: 'longblob', nullable: true })
  conceptualMapImage: Buffer;

  @Column({ type: 'longblob', nullable: true })
  textualReminderImage: Buffer;

  @Column({ type: 'longblob', nullable: true })
  reminderVideo: Buffer;

  @Column({ type: 'longtext', nullable: true })
  exerciseImages: string;

  @ManyToOne(() => User, { eager: true, nullable: true })
  @JoinColumn({ name: 'createdBy' })
  createdBy: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
