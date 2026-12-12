import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../environments/environment';
import { CourseList } from './course-list';

describe('CourseList', () => {
  const coursesUrl = `${environment.apiUrl}/courses`;

  let http: HttpTestingController;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    page = TestBed.createComponent(CourseList).nativeElement;
    TestBed.tick();
  });

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
  });

  async function answerWith(answer: (call: TestRequest) => void): Promise<void> {
    answer(http.expectOne(coursesUrl));
    await TestBed.inject(ApplicationRef).whenStable();
  }

  function text(selector: string): string | undefined {
    return page.querySelector(selector)?.textContent?.trim();
  }

  it('shows a loading status while the request is pending', async () => {
    expect(text('[role="status"]')).toBe('Loading courses...');
    await answerWith((call) => call.flush([]));
  });

  it('shows the empty message when there are no courses', async () => {
    await answerWith((call) => call.flush([]));

    expect(text('.notice')).toBe('No courses yet.');
  });

  it('shows each course in API order with an empty cell for a missing description', async () => {
    await answerWith((call) =>
      call.flush([
        { id: 2, title: 'Algorithms', description: 'Sorting and searching.' },
        { id: 1, title: 'Networks', description: null },
      ]),
    );

    const rows = [...page.querySelectorAll('tbody tr')].map((row) =>
      [...row.querySelectorAll('td')].map((cell) => cell.textContent?.trim().replace(/\s+/g, ' ')),
    );
    expect(rows).toEqual([
      ['Algorithms', 'Sorting and searching.', 'Edit Delete'],
      ['Networks', '', 'Edit Delete'],
    ]);
  });

  it('links to the add form and to the edit form of each course', async () => {
    await answerWith((call) => call.flush([{ id: 2, title: 'Algorithms', description: null }]));

    expect(page.querySelector('.catalog-header a')?.getAttribute('href')).toBe('/courses/new');
    const editLink = page.querySelector('tbody a');
    expect(editLink?.getAttribute('href')).toBe('/courses/2/edit');
    expect(editLink?.getAttribute('aria-label')).toBe('Edit Algorithms');
  });

  it('shows the error alert and loads again on retry', async () => {
    await answerWith((call) => call.error(new ProgressEvent('error')));

    expect(text('[role="alert"] p')).toBe(
      'Cannot reach the server. Check that the API is running.',
    );

    page.querySelector<HTMLButtonElement>('[role="alert"] button')?.click();
    TestBed.tick();
    await answerWith((call) => call.flush([]));

    expect(text('.notice')).toBe('No courses yet.');
  });

  describe('deleting a course', () => {
    const courses = [
      { id: 2, title: 'Algorithms', description: null },
      { id: 1, title: 'Networks', description: null },
    ];

    beforeEach(async () => answerWith((call) => call.flush(courses)));

    function deleteButton(title = 'Algorithms'): HTMLButtonElement | null {
      return page.querySelector<HTMLButtonElement>(`button[aria-label="Delete ${title}"]`);
    }

    function titles(): (string | undefined)[] {
      return [...page.querySelectorAll('.title')].map((cell) => cell.textContent?.trim());
    }

    async function clickDelete(isConfirmed: boolean, title = 'Algorithms'): Promise<void> {
      vi.spyOn(window, 'confirm').mockReturnValue(isConfirmed);
      deleteButton(title)?.click();
      await TestBed.inject(ApplicationRef).whenStable();
    }

    async function answerDelete(status: number, statusText: string): Promise<void> {
      http.expectOne(`${coursesUrl}/2`).flush(null, { status, statusText });
      await TestBed.inject(ApplicationRef).whenStable();
    }

    it('asks with the course title and removes the row after a confirmed delete', async () => {
      await clickDelete(true);

      expect(window.confirm).toHaveBeenCalledWith('Delete "Algorithms"?');
      expect(deleteButton()?.disabled).toBe(true);
      await answerDelete(204, 'No Content');

      expect(titles()).toEqual(['Networks']);
      expect(page.querySelector('[role="alert"]')).toBeNull();
      expect(document.activeElement?.id).toBe('catalog-heading');
    });

    it('sends no request when the confirm is cancelled', async () => {
      await clickDelete(false);

      http.expectNone(`${coursesUrl}/2`);
      expect(titles()).toEqual(['Algorithms', 'Networks']);
    });

    it('keeps the row and shows the message after a 500', async () => {
      await clickDelete(true);
      await answerDelete(500, 'Server Error');

      expect(titles()).toEqual(['Algorithms', 'Networks']);
      expect(text('[role="alert"]')).toBe('Something went wrong. Please try again.');
      expect(deleteButton()?.disabled).toBe(false);
    });

    it('says the course no longer exists and reloads the list after a 404', async () => {
      await clickDelete(true);
      http.expectOne(`${coursesUrl}/2`).flush(null, { status: 404, statusText: 'Not Found' });
      TestBed.tick();

      expect(text('[role="alert"]')).toBe('This course no longer exists.');
      await answerWith((call) => call.flush([courses[1]]));
      expect(titles()).toEqual(['Networks']);
      expect(text('[role="alert"]')).toBe('This course no longer exists.');
    });

    it('says the server cannot be reached and keeps the row when there is no response', async () => {
      await clickDelete(true);
      http.expectOne(`${coursesUrl}/2`).error(new ProgressEvent('error'));
      await TestBed.inject(ApplicationRef).whenStable();

      expect(titles()).toEqual(['Algorithms', 'Networks']);
      expect(text('[role="alert"]')).toBe(
        'Cannot reach the server. Check that the API is running.',
      );
    });

    it('clears the message when the next delete starts', async () => {
      await clickDelete(true);
      await answerDelete(500, 'Server Error');
      await clickDelete(true);

      expect(page.querySelector('[role="alert"]')).toBeNull();
      await answerDelete(204, 'No Content');
    });

    it('disables only the row being deleted', async () => {
      await clickDelete(true);

      expect(deleteButton('Algorithms')?.disabled).toBe(true);
      expect(deleteButton('Networks')?.disabled).toBe(false);
      await answerDelete(204, 'No Content');
    });

    it('still reloads after a 404 when another delete finishes during the reload', async () => {
      await clickDelete(true, 'Algorithms');
      await clickDelete(true, 'Networks');
      http.expectOne(`${coursesUrl}/1`).flush(null, { status: 404, statusText: 'Not Found' });
      TestBed.tick();
      http.expectOne(`${coursesUrl}/2`).flush(null, { status: 204, statusText: 'No Content' });
      TestBed.tick();

      await answerWith((call) => call.flush([courses[0]]));

      expect(text('[role="alert"]')).toBe('This course no longer exists.');
      expect(titles()).toEqual([]);
      expect(text('.notice:not(.notice-error)')).toBe('No courses yet.');
    });
  });
});
