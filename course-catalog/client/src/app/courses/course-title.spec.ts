import { FormControl } from '@angular/forms';
import { titleLengthMessage, titleRequiredMessage, validateTitle } from './course-title';

describe('validateTitle', () => {
  function messageFor(title: string): string | undefined {
    return validateTitle(new FormControl(title, { nonNullable: true }))?.['message'];
  }

  it.each(['', '   '])('rejects the blank title "%s" as required', (title) => {
    expect(messageFor(title)).toBe(titleRequiredMessage);
  });

  it.each(['ab', '  ab  ', 'a'.repeat(101)])('rejects a title outside the limits', (title) => {
    expect(messageFor(title)).toBe(titleLengthMessage);
  });

  it.each(['abc', 'a'.repeat(100), `  ${'a'.repeat(100)}  `])(
    'accepts a title inside the limits',
    (title) => {
      expect(messageFor(title)).toBeUndefined();
    },
  );

  it('uses the same messages as the API', () => {
    expect(titleRequiredMessage).toBe('Title is required.');
    expect(titleLengthMessage).toBe('Title must be between 3 and 100 characters.');
  });
});
