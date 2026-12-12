import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Course, CourseRequest } from './course';

@Service()
export class CourseService {
  private readonly http = inject(HttpClient);
  private readonly coursesUrl = `${environment.apiUrl}/courses`;

  getAll(): Observable<Course[]> {
    return this.http.get<Course[]>(this.coursesUrl);
  }

  getById(id: number): Observable<Course> {
    return this.http.get<Course>(this.courseUrl(id));
  }

  create(request: CourseRequest): Observable<Course> {
    return this.http.post<Course>(this.coursesUrl, request);
  }

  update(id: number, request: CourseRequest): Observable<void> {
    return this.http.put<void>(this.courseUrl(id), request);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(this.courseUrl(id));
  }

  private courseUrl(id: number): string {
    return `${this.coursesUrl}/${id}`;
  }
}
