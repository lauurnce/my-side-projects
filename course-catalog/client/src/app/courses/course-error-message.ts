import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';

const noResponseStatus = 0;

export const unreachableServerMessage = 'Cannot reach the server. Check that the API is running.';
export const missingCourseMessage = 'This course no longer exists.';
export const unexpectedErrorMessage = 'Something went wrong. Please try again.';

export function courseErrorMessage(error: HttpErrorResponse): string {
  if (error.status === noResponseStatus) {
    return unreachableServerMessage;
  }

  if (error.status === HttpStatusCode.NotFound) {
    return missingCourseMessage;
  }

  if (error.status === HttpStatusCode.BadRequest) {
    return firstValidationMessage(error) ?? unexpectedErrorMessage;
  }

  return unexpectedErrorMessage;
}

export function titleValidationMessage(error: HttpErrorResponse): string | null {
  return firstText(validationErrors(error)['title']);
}

function firstValidationMessage(error: HttpErrorResponse): string | null {
  return firstText(Object.values(validationErrors(error)).flat());
}

function validationErrors(error: HttpErrorResponse): Record<string, unknown> {
  const problem = error.error as { errors?: unknown } | null;
  const errors = problem?.errors;
  return typeof errors === 'object' && errors !== null ? { ...errors } : {};
}

function firstText(values: unknown): string | null {
  if (!Array.isArray(values)) {
    return null;
  }

  const candidates: unknown[] = values;
  return candidates.find((value) => typeof value === 'string') ?? null;
}
