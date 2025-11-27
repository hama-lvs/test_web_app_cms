import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { LessonsService, Lesson } from '../../services/lessons.service';

@Component({
  selector: 'app-lessons-list',
  templateUrl: './lessons-list.html',
  styleUrl: './lessons-list.css',
  standalone: false
})
export class LessonsListComponent implements OnInit {
  lessons: Lesson[] = [];
  filteredLessons: Lesson[] = [];
  loading: boolean = false;
  error: string = '';
  
  // Filters
  selectedLevel: string = '';
  selectedSubject: string = '';
  searchTerm: string = '';

  levels = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year', '6th Year'];
  subjects = ['إملاء', 'فرنسية', 'إيقاظ علمي', 'حساب', 'قواعد اللغة', 'إنتاج كتابي', 'قراءة'];

  constructor(
    private lessonsService: LessonsService,
    public router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('LessonsListComponent initialized');
    this.loadLessons();
  }

  loadLessons(): void {
    console.log('Loading lessons...');
    this.loading = true;
    this.error = '';

    this.lessonsService.getAllLessons().subscribe(
      (data) => {
        console.log('Lessons loaded:', data);
        console.log('Number of lessons:', data.length);
        this.lessons = data;
        this.filteredLessons = data;
        this.loading = false;
        console.log('Filtered lessons:', this.filteredLessons);
        // Manually trigger change detection
        this.cdr.detectChanges();
      },
      (error) => {
        this.loading = false;
        console.error('Error loading lessons:', error);
        this.error = error.error?.message || 'Failed to load lessons. Please try again.';
        // Manually trigger change detection on error
        this.cdr.detectChanges();
      }
    );
  }

  applyFilters(): void {
    this.filteredLessons = this.lessons.filter(lesson => {
      const matchesLevel = !this.selectedLevel || lesson.level === this.selectedLevel;
      const matchesSubject = !this.selectedSubject || lesson.subject === this.selectedSubject;
      const matchesSearch = !this.searchTerm || 
        lesson.lessonName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        lesson.chapter.toLowerCase().includes(this.searchTerm.toLowerCase());

      return matchesLevel && matchesSubject && matchesSearch;
    });
  }

  onLevelChange(): void {
    this.applyFilters();
  }

  onSubjectChange(): void {
    this.applyFilters();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  clearFilters(): void {
    this.selectedLevel = '';
    this.selectedSubject = '';
    this.searchTerm = '';
    this.filteredLessons = this.lessons;
  }

  viewLessonDetails(lesson: Lesson): void {
    // Navigate to lesson details page with lesson ID
    this.router.navigate(['/admin/lessons', lesson.id], { state: { lesson } });
  }

  deleteLesson(id: string | undefined): void {
    if (!id) return;

    if (confirm('Are you sure you want to delete this lesson?')) {
      // Optimistic update - remove from UI immediately
      const lessonIndex = this.lessons.findIndex(lesson => lesson.id === id);
      const deletedLesson = this.lessons[lessonIndex];
      
      this.lessons = this.lessons.filter(lesson => lesson.id !== id);
      this.applyFilters();
      this.cdr.detectChanges();

      // Make the API call in the background
      this.lessonsService.deleteLesson(id).subscribe(
        () => {
          console.log('Lesson deleted successfully');
        },
        (error) => {
          console.error('Error deleting lesson:', error);
          // Restore the lesson if deletion failed
          this.lessons.splice(lessonIndex, 0, deletedLesson);
          this.applyFilters();
          this.error = 'Failed to delete lesson. It has been restored.';
          this.cdr.detectChanges();
        }
      );
    }
  }
}
