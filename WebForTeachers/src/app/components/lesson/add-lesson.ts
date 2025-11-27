import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LessonsService } from '../../services/lessons.service';

@Component({
  selector: 'app-add-lesson',
  templateUrl: './add-lesson.html',
  styleUrl: './add-lesson.css',
  standalone: false
})
export class AddLessonComponent {

  lessonName: string = '';
  level: string = '';
  subject: string = '';
  chapter: string = '';
  conceptualMapImage: File | null = null;
  textualReminderImage: File | null = null;
  reminderVideo: File | null = null;
  exerciseImages: File[] = [];
  isDragOver: boolean = false;
  
  loading: boolean = false;
  success: string = '';
  error: string = '';

  levels = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year', '6th Year'];
  subjects = ['إملاء', 'فرنسية', 'إيقاظ علمي', 'حساب', 'قواعد اللغة', 'إنتاج كتابي', 'قراءة'];
  chapters = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

  constructor(private lessonsService: LessonsService, private router: Router) {}

  onConceptualMapSelected(event: any): void {
    this.conceptualMapImage = event.target.files[0];
  }

  onTextualReminderSelected(event: any): void {
    this.textualReminderImage = event.target.files[0];
  }

  onReminderVideoSelected(event: any): void {
    this.reminderVideo = event.target.files[0];
  }

  onExerciseImagesSelected(event: any): void {
    const files = Array.from(event.target.files) as File[];
    this.exerciseImages = [...this.exerciseImages, ...files];
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
  }

  onDropExerciseImages(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;

    const files = event.dataTransfer?.files;
    if (files) {
      const imageFiles = Array.from(files).filter((file: any) => file.type.startsWith('image/'));
      this.exerciseImages = [...this.exerciseImages, ...imageFiles];
    }
  }

  removeExerciseImage(index: number): void {
    this.exerciseImages.splice(index, 1);
  }

  clearExerciseImages(): void {
    this.exerciseImages = [];
  }

  addLesson(): void {
    if (!this.lessonName || !this.level || !this.subject || !this.chapter) {
      this.error = 'Please fill in all required fields';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    // Prepare FormData with files
    const formData = new FormData();
    formData.append('lessonName', this.lessonName);
    formData.append('level', this.level);
    formData.append('subject', this.subject);
    formData.append('chapter', this.chapter);

    // Add files with correct field names
    if (this.conceptualMapImage) {
      formData.append('conceptualMapImage', this.conceptualMapImage, this.conceptualMapImage.name);
    }
    if (this.textualReminderImage) {
      formData.append('textualReminderImage', this.textualReminderImage, this.textualReminderImage.name);
    }
    if (this.reminderVideo) {
      formData.append('reminderVideo', this.reminderVideo, this.reminderVideo.name);
    }
    if (this.exerciseImages.length > 0) {
      this.exerciseImages.forEach((img) => {
        formData.append('exerciseImages', img, img.name);
      });
    }

    // Call backend API
    this.lessonsService.createLessonWithFiles(formData).subscribe(
      (response: any) => {
        this.loading = false;
        this.success = 'Lesson added successfully!';
        console.log('Lesson added successfully:', response);
        
        // Reset form
        this.lessonName = '';
        this.level = '';
        this.subject = '';
        this.chapter = '';
        this.conceptualMapImage = null;
        this.textualReminderImage = null;
        this.reminderVideo = null;
        this.exerciseImages = [];
        
        // Refresh the page after 2 seconds to allow user to see the success message
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      },
      (error: any) => {
        this.loading = false;
        console.error('Error adding lesson:', error);
        this.error = error.error?.message || 'Failed to add lesson. Please try again.';
      }
    );
  }

  goBack(): void {
    this.router.navigate(['/admin']);
  }
}
