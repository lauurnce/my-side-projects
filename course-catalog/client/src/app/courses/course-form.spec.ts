import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { CourseForm } from './course-form';

describe('CourseForm', () => {
  const coursesUrl = `${environment.apiUrl}/courses`;

  let http: HttpTestingController;
  let fixture: ComponentFixture<CourseForm>;
  let page: HTMLElement;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(CourseForm);
    page = fixture.nativeElement;
  });

  afterEach(() => http.verify());

  async function settle(): Promise<void> {
    TestBed.tick();
    await TestBed.inject(ApplicationRef).whenStable();
  }

  function type(selector: string, value: string): void {
    const field = page.querySelector<HTMLInputElement | HTMLTextAreaElement>(selector);
    if (!field) {
      throw new Error(`No field matches ${selector}.`);
    }
    field.value = value;
    field.dispatchEvent(new Event('input'));
  }

  async function submit(): Promise<void> {
    page.querySelector('form')?.dispatchEvent(new Event('submit'));
    await settle();
  }

  function text(selector: string): string | undefined {
    return page.querySelector(selector)?.textContent?.trim();
  }

  describe('adding a course', () => {
    beforeEach(async () => settle());

    it('sends no request and shows the required message for a blank title', async () => {
      await submit();

      http.expectNone(coursesUrl);
      expect(text('#title-error')).toBe('Title is required.');
      expect(page.querySelector('#title')?.getAttribute('aria-invalid')).toBe('true');
    });

    it('sends no request and shows the length message for a short title', async () => {
      type('#title', 'ab');
      await submit();

      http.expectNone(coursesUrl);
      expect(text('#title-error')).toBe('Title must be between 3 and 100 characters.');
    });

    it('sends no request and shows the length message for a 101 character title', async () => {
      type('#title', 'a'.repeat(101));
      await submit();

      http.expectNone(coursesUrl);
      expect(text('#title-error')).toBe('Title must be between 3 and 100 characters.');
      expect(text('#title-count')).toBe('101/100');
    });

    it('shows the message once the title loses focus, before any submit', async () => {
      type('#title', 'ab');
      page.querySelector('#title')?.dispatchEvent(new Event('blur'));
      await settle();

      expect(text('#title-error')).toBe('Title must be between 3 and 100 characters.');
      expect(page.querySelector('#title')?.getAttribute('aria-invalid')).toBe('true');
    });

    it('counts the trimmed title length', async () => {
      type('#title', '  Networks  ');
      await settle();

      expect(text('#title-count')).toBe('8/100');
    });

    it('creates with the trimmed title and null for a blank description, then returns to the list', async () => {
      type('#title', '  Compiler Design  ');
      type('#description', '   ');
      await submit();

      const call = http.expectOne(coursesUrl);
      expect(call.request.method).toBe('POST');
      expect(call.request.body).toEqual({ title: 'Compiler Design', description: null });
      call.flush({ id: 9, title: 'Compiler Design', description: null });
      expect(navigate).toHaveBeenCalledWith(['/courses']);
    });

    it('sends one request when save is pressed twice', async () => {
      type('#title', 'Compiler Design');
      await submit();
      await submit();

      expect(page.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
      http.expectOne(coursesUrl).flush({ id: 9, title: 'Compiler Design', description: null });
    });

    it('shows the title message from a 400 response under the field', async () => {
      type('#title', 'Compiler Design');
      await submit();

      http
        .expectOne(coursesUrl)
        .flush(
          { errors: { title: ['Title must be between 3 and 100 characters.'] } },
          { status: 400, statusText: 'Bad Request' },
        );
      await settle();

      expect(text('#title-error')).toBe('Title must be between 3 and 100 characters.');
      expect(navigate).not.toHaveBeenCalled();
    });

    it('says the server cannot be reached and keeps the typed values when the save fails', async () => {
      type('#title', 'Compiler Design');
      await submit();

      http.expectOne(coursesUrl).error(new ProgressEvent('error'));
      await settle();

      expect(text('[role="alert"]')).toBe(
        'Cannot reach the server. Check that the API is running.',
      );
      expect(page.querySelector<HTMLInputElement>('#title')?.value).toBe('Compiler Design');
    });

    it('shows the general message for a 500', async () => {
      type('#title', 'Compiler Design');
      await submit();

      http.expectOne(coursesUrl).flush(null, { status: 500, statusText: 'Server Error' });
      await settle();

      expect(text('[role="alert"]')).toBe('Something went wrong. Please try again.');
    });

    it('shows a 400 without a title message above the form and leaves the title valid', async () => {
      type('#title', 'Compiler Design');
      await submit();

      http
        .expectOne(coursesUrl)
        .flush(
          { errors: { description: ['Description is too long.'] } },
          { status: 400, statusText: 'Bad Request' },
        );
      await settle();

      expect(text('[role="alert"]')).toBe('Description is too long.');
      expect(text('#title-error')).toBe('');
      expect(page.querySelector('#title')?.getAttribute('aria-invalid')).toBeNull();
    });
  });

  describe('opening an id that is not a whole number', () => {
    it.each(['0x2', '1e1', '2.0', '0', 'abc'])(
      'says the course no longer exists for "%s" without a request',
      async (id) => {
        fixture.componentRef.setInput('id', id);
        await settle();

        http.expectNone(`${coursesUrl}/${id}`);
        expect(text('[role="alert"] p')).toBe('This course no longer exists.');
      },
    );
  });

  describe('editing a course', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('id', '7');
      TestBed.tick();
    });

    it('loads the course into the form and updates it on save', async () => {
      expect(text('[role="status"]')).toBe('Loading course...');
      http.expectOne(`${coursesUrl}/7`).flush({ id: 7, title: 'Networks', description: null });
      await settle();

      expect(page.querySelector<HTMLInputElement>('#title')?.value).toBe('Networks');
      type('#title', 'Computer Networks');
      await submit();

      const call = http.expectOne(`${coursesUrl}/7`);
      expect(call.request.method).toBe('PUT');
      expect(call.request.body).toEqual({ title: 'Computer Networks', description: null });
      call.flush(null, { status: 204, statusText: 'No Content' });
      expect(navigate).toHaveBeenCalledWith(['/courses']);
    });

    it('says the course no longer exists after a 404', async () => {
      http.expectOne(`${coursesUrl}/7`).flush(null, { status: 404, statusText: 'Not Found' });
      await settle();

      expect(text('[role="alert"] p')).toBe('This course no longer exists.');
      expect(page.querySelector('[role="alert"] a')?.getAttribute('href')).toBe('/courses');
    });

    it('says the course no longer exists when the save returns a 404', async () => {
      http.expectOne(`${coursesUrl}/7`).flush({ id: 7, title: 'Networks', description: null });
      await settle();
      await submit();

      http.expectOne(`${coursesUrl}/7`).flush(null, { status: 404, statusText: 'Not Found' });
      await settle();

      expect(text('[role="alert"] p')).toBe('This course no longer exists.');
      expect(navigate).not.toHaveBeenCalled();
    });

    it('says the server cannot be reached when the course cannot be loaded', async () => {
      http.expectOne(`${coursesUrl}/7`).error(new ProgressEvent('error'));
      await settle();

      expect(text('[role="alert"] p')).toBe(
        'Cannot reach the server. Check that the API is running.',
      );
    });
  });
});
