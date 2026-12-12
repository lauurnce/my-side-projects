import { HttpErrorResponse } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { Course, CourseRequest } from './course';
import { CourseService } from './course-service';

describe('CourseService', () => {
  const coursesUrl = `${environment.apiUrl}/courses`;
  const course: Course = { id: 7, title: 'Web Development', description: null };
  const request: CourseRequest = { title: 'Web Development', description: null };

  let service: CourseService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
    service = TestBed.inject(CourseService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('getAll sends GET to the courses url', () => {
    let result: Course[] | undefined;
    service.getAll().subscribe((courses) => (result = courses));

    const call = http.expectOne(coursesUrl);
    expect(call.request.method).toBe('GET');
    call.flush([course]);
    expect(result).toEqual([course]);
  });

  it('getById sends GET to the course url', () => {
    let result: Course | undefined;
    service.getById(7).subscribe((found) => (result = found));

    const call = http.expectOne(`${coursesUrl}/7`);
    expect(call.request.method).toBe('GET');
    call.flush(course);
    expect(result).toEqual(course);
  });

  it('create sends POST with the request body', () => {
    service.create(request).subscribe();

    const call = http.expectOne(coursesUrl);
    expect(call.request.method).toBe('POST');
    expect(call.request.body).toEqual(request);
    call.flush(course, { status: 201, statusText: 'Created' });
  });

  it('update sends PUT to the course url with the request body', () => {
    service.update(7, request).subscribe();

    const call = http.expectOne(`${coursesUrl}/7`);
    expect(call.request.method).toBe('PUT');
    expect(call.request.body).toEqual(request);
    call.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('remove sends DELETE to the course url', () => {
    service.remove(7).subscribe();

    const call = http.expectOne(`${coursesUrl}/7`);
    expect(call.request.method).toBe('DELETE');
    call.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('passes errors to the subscriber', () => {
    let status: number | undefined;
    service.getAll().subscribe({ error: (error: HttpErrorResponse) => (status = error.status) });

    http.expectOne(coursesUrl).flush(null, { status: 500, statusText: 'Server Error' });
    expect(status).toBe(500);
  });
});
