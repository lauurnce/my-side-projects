import { HttpErrorResponse } from '@angular/common/http';
import { courseErrorMessage, titleValidationMessage } from './course-error-message';

describe('courseErrorMessage', () => {
  it('says the server cannot be reached when there is no response', () => {
    const error = new HttpErrorResponse({ status: 0, error: new ProgressEvent('error') });

    expect(courseErrorMessage(error)).toBe(
      'Cannot reach the server. Check that the API is running.',
    );
  });

  it('says the course no longer exists for a 404', () => {
    expect(courseErrorMessage(new HttpErrorResponse({ status: 404 }))).toBe(
      'This course no longer exists.',
    );
  });

  it('returns the validation message of the server for a 400', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: { errors: { title: ['Title is required.'] } },
    });

    expect(courseErrorMessage(error)).toBe('Title is required.');
  });

  it('falls back to the general message for a 400 whose errors are not a list of fields', () => {
    const error = new HttpErrorResponse({ status: 400, error: { errors: 'Bad request' } });

    expect(courseErrorMessage(error)).toBe('Something went wrong. Please try again.');
  });

  it('reads the title message only from the title field', () => {
    const withTitle = new HttpErrorResponse({
      status: 400,
      error: { errors: { title: ['Title is required.'] } },
    });
    const withoutTitle = new HttpErrorResponse({
      status: 400,
      error: { errors: { description: ['Description is too long.'] } },
    });

    expect(titleValidationMessage(withTitle)).toBe('Title is required.');
    expect(titleValidationMessage(withoutTitle)).toBeNull();
  });

  it('falls back to the general message for a 400 without field errors', () => {
    expect(courseErrorMessage(new HttpErrorResponse({ status: 400, error: null }))).toBe(
      'Something went wrong. Please try again.',
    );
  });

  it('returns the general message for any other status', () => {
    expect(courseErrorMessage(new HttpErrorResponse({ status: 500 }))).toBe(
      'Something went wrong. Please try again.',
    );
  });
});
