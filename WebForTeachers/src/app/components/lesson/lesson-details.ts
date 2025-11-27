import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LessonsService, Lesson } from '../../services/lessons.service';

@Component({
  selector: 'app-lesson-details',
  templateUrl: './lesson-details.html',
  styleUrl: './lesson-details.css',
  standalone: false
})
export class LessonDetailsComponent implements OnInit, OnDestroy {
  lesson: Lesson | null = null;
  loading: boolean = true;
  error: string = '';
  selectedImageIndex: number = -1;
  showImageModal: boolean = false;
  imageCache: Map<string, string> = new Map();
  imagesLoading: Map<string, boolean> = new Map();
  private timeoutIds: number[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private lessonsService: LessonsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnDestroy(): void {
    // Clear all pending timeouts
    this.timeoutIds.forEach(id => clearTimeout(id));
  }

  ngOnInit(): void {
    const lessonId = this.route.snapshot.paramMap.get('id');
    
    // Try to get lesson from router state first
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state?.['lesson']) {
      this.lesson = navigation.extras.state['lesson'];
      this.loading = false;
    } else if (lessonId) {
      // Otherwise fetch from API
      this.loadLessonDetails(lessonId);
    }
  }

  loadLessonDetails(id: string): void {
    this.loading = true;
    this.error = '';

    console.log('Loading lesson details for ID:', id);

    this.lessonsService.getLessonById(id).subscribe(
      (data) => {
        console.log('Lesson data received:', data);
        this.lesson = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      (error) => {
        this.loading = false;
        console.error('Error loading lesson details:', error);
        console.error('Error status:', error.status);
        console.error('Error message:', error.message);
        console.error('Error response:', error.error);
        this.error = error.error?.message || 'Failed to load lesson details. Please try again.';
        this.cdr.markForCheck();
      }
    );
  }

  getImageUrl(imageData: any, cacheKey: string = 'image'): string {
    if (!imageData) {
      console.log('No image data for', cacheKey);
      return '';
    }
    
    // Check cache first
    if (this.imageCache.has(cacheKey)) {
      const cached = this.imageCache.get(cacheKey);
      console.log('Returning cached URL for', cacheKey);
      return cached || '';
    }
    
    // If it's already a data URL (from backend)
    if (typeof imageData === 'string' && (imageData.startsWith('data:') || imageData.startsWith('/'))) {
      console.log('Image data is already a URL for', cacheKey);
      this.imageCache.set(cacheKey, imageData);
      return imageData;
    }
    
    // If it's a Buffer object or array
    if (typeof imageData === 'object') {
      try {
        console.log('Converting buffer to base64 for', cacheKey, 'Type:', typeof imageData);
        
        let bytes: Uint8Array;
        
        // Handle different buffer formats
        if (imageData.data) {
          bytes = new Uint8Array(imageData.data);
        } else if (Array.isArray(imageData)) {
          bytes = new Uint8Array(imageData);
        } else if (imageData instanceof Uint8Array) {
          bytes = imageData;
        } else {
          console.error('Unknown buffer format for', cacheKey);
          return '';
        }
        
        console.log('Buffer size:', bytes.byteLength, 'bytes');
        
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        
        // Determine MIME type based on cache key
        let mimeType = 'image/jpeg';
        if (cacheKey.includes('Video') || cacheKey.includes('video')) {
          mimeType = 'video/mp4';
        }
        
        const url = 'data:' + mimeType + ';base64,' + btoa(binary);
        console.log('Converted to data URL for', cacheKey);
        this.imageCache.set(cacheKey, url);
        return url;
      } catch (error) {
        console.error('Error converting buffer for', cacheKey, ':', error);
        return '';
      }
    }
    
    console.log('Unhandled image data type for', cacheKey);
    return '';
  }

  getExerciseImages(): any[] {
    if (!this.lesson?.exerciseImages) {
      console.log('No exercise images in lesson');
      return [];
    }
    
    console.log('Exercise images type:', typeof this.lesson.exerciseImages);
    console.log('Exercise images value:', this.lesson.exerciseImages);
    
    if (typeof this.lesson.exerciseImages === 'string') {
      try {
        const parsed = JSON.parse(this.lesson.exerciseImages);
        console.log('Parsed exercise images:', parsed);
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        console.error('Error parsing exercise images JSON:', error);
        console.log('Raw exercise images string:', this.lesson.exerciseImages.substring(0, 200));
        return [];
      }
    }
    
    if (Array.isArray(this.lesson.exerciseImages)) {
      console.log('Exercise images is already an array');
      return this.lesson.exerciseImages;
    }
    
    console.log('Exercise images is not a string or array');
    return [];
  }

  getExerciseImageUrl(imageData: any): string {
    if (!imageData) return '';
    
    // If it's already a data URL
    if (typeof imageData === 'string' && imageData.startsWith('data:')) {
      return imageData;
    }
    
    // If it's a base64 string (from JSON)
    if (typeof imageData === 'string') {
      try {
        return 'data:image/jpeg;base64,' + imageData;
      } catch (error) {
        console.error('Error processing base64 string:', error);
        return '';
      }
    }
    
    // If it's a Buffer object
    if (typeof imageData === 'object') {
      try {
        let bytes: Uint8Array;
        
        if (imageData.data) {
          bytes = new Uint8Array(imageData.data);
        } else if (Array.isArray(imageData)) {
          bytes = new Uint8Array(imageData);
        } else if (imageData instanceof Uint8Array) {
          bytes = imageData;
        } else {
          return '';
        }
        
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        
        return 'data:image/jpeg;base64,' + btoa(binary);
      } catch (error) {
        console.error('Error converting exercise image:', error);
        return '';
      }
    }
    
    return '';
  }

  openImageModal(index: number): void {
    this.selectedImageIndex = index;
    this.showImageModal = true;
  }

  closeImageModal(): void {
    this.selectedImageIndex = -1;
    this.showImageModal = false;
  }

  goBack(): void {
    this.router.navigate(['/admin/lessons']);
  }
}
