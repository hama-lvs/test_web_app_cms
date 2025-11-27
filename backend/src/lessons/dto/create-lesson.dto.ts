export class CreateLessonDto {
  lessonName: string;
  level: string;
  subject: string;
  chapter: string;
  conceptualMapImage?: Buffer;
  conceptualMapImageName?: string;
  textualReminderImage?: Buffer;
  textualReminderImageName?: string;
  reminderVideo?: Buffer;
  reminderVideoName?: string;
  exerciseImages?: { data: Buffer; name: string }[];
}
