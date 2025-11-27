import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Lesson {
  id?: string;
  lessonName: string;
  level: string;
  subject: string;
  chapter: string;
  conceptualMapImage?: any;
  textualReminderImage?: any;
  reminderVideo?: any;
  exerciseImages?: string;
  createdBy?: {
    id: string;
    email: string;
    nom: string;
    prenom: string;
    role: string;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class LessonsService {
  private apiUrl = 'http://localhost:3000/lessons';

  constructor(private http: HttpClient) {}

  createLesson(lessonData: Partial<Lesson>): Observable<Lesson> {
    return this.http.post<Lesson>(this.apiUrl, lessonData);
  }

  createLessonWithFiles(formData: FormData): Observable<Lesson> {
    return this.http.post<Lesson>(this.apiUrl, formData);
  }

  getAllLessons(): Observable<Lesson[]> {
    return this.http.get<Lesson[]>(this.apiUrl);
  }

  getLessonById(id: string): Observable<Lesson> {
    return this.http.get<Lesson>(`${this.apiUrl}/${id}`);
  }

  searchLessons(level?: string, subject?: string): Observable<Lesson[]> {
    let params = new HttpParams();
    if (level) {
      params = params.set('level', level);
    }
    if (subject) {
      params = params.set('subject', subject);
    }
    return this.http.get<Lesson[]>(`${this.apiUrl}/search`, { params });
  }

  updateLesson(id: string, lessonData: Partial<Lesson>): Observable<Lesson> {
    return this.http.put<Lesson>(`${this.apiUrl}/${id}`, lessonData);
  }

  deleteLesson(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}
