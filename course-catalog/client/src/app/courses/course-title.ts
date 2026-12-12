import { AbstractControl, ValidationErrors } from '@angular/forms';

const titleMinimumLength = 3;
export const titleMaximumLength = 100;
export const titleRequiredMessage = 'Title is required.';
export const titleLengthMessage = `Title must be between ${titleMinimumLength} and ${titleMaximumLength} characters.`;

export function validateTitle(control: AbstractControl<string>): ValidationErrors | null {
  const title = control.value.trim();
  if (title.length === 0) {
    return { message: titleRequiredMessage };
  }

  if (title.length < titleMinimumLength || title.length > titleMaximumLength) {
    return { message: titleLengthMessage };
  }

  return null;
}
