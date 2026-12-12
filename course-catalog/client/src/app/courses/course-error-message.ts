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

function firstValidationMessage(error: HttpErrorResponse): string | null {
  const problem = error.error as { errors?: Record<string, unknown> } | null;
  const messages: unknown[] = Object.values(problem?.errors ?? {}).flat();
  return messages.find((message) => typeof message === 'string') ?? null;
}
