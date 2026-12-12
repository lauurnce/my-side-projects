import { AbstractControl, ValidationErrors } from '@angular/forms';

export const titleMinLength = 3;
export const titleMaxLength = 100;
export const titleRequiredMessage = 'Title is required.';
export const titleLengthMessage = `Title must be between ${titleMinLength} and ${titleMaxLength} characters.`;

export function validateTitle(control: AbstractControl<string>): ValidationErrors | null {
  const title = control.value.trim();
  if (title.length === 0) {
    return { message: titleRequiredMessage };
  }

  if (title.length < titleMinLength || title.length > titleMaxLength) {
    return { message: titleLengthMessage };
  }

  return null;
}
