import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { CourseList } from './course-list';

describe('CourseList', () => {
  const coursesUrl = `${environment.apiUrl}/courses`;

  let http: HttpTestingController;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    page = TestBed.createComponent(CourseList).nativeElement;
    TestBed.tick();
  });

  afterEach(() => http.verify());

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
      [...row.querySelectorAll('td')].map((cell) => cell.textContent?.trim()),
    );
    expect(rows).toEqual([
      ['Algorithms', 'Sorting and searching.'],
      ['Networks', ''],
    ]);
  });

  it('shows the error alert and loads again on retry', async () => {
    await answerWith((call) => call.flush(null, { status: 0, statusText: 'Unknown Error' }));

    expect(text('[role="alert"] p')).toBe('Could not load courses. Check that the API is running.');

    page.querySelector<HTMLButtonElement>('[role="alert"] button')?.click();
    TestBed.tick();
    await answerWith((call) => call.flush([]));

    expect(text('.notice')).toBe('No courses yet.');
  });
});
