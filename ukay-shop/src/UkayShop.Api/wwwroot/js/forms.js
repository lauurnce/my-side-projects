import { ApiError } from './api.js';

export function showAlert(region, message) {
  region.textContent = message;
  region.hidden = false;
}

export function clearAlert(region) {
  region.textContent = '';
  region.hidden = true;
}

function setFieldError(form, fieldName, message) {
  const errorNode = form.querySelector(`[data-error-for="${fieldName}"]`);
  if (!errorNode) {
    return false;
  }
  errorNode.textContent = message;
  const field = form.elements[fieldName];
  if (field instanceof Element) {
    field.setAttribute('aria-invalid', 'true');
  }
  return true;
}

export function clearFieldErrors(form) {
  for (const errorNode of form.querySelectorAll('[data-error-for]')) {
    errorNode.textContent = '';
  }
  for (const field of form.querySelectorAll('[aria-invalid]')) {
    field.removeAttribute('aria-invalid');
  }
}

function validateOnClient(form) {
  const invalidFields = [...form.elements].filter((field) => field.name && !field.checkValidity());
  for (const field of invalidFields) {
    setFieldError(form, field.name, field.validationMessage);
  }
  invalidFields[0]?.focus();
  return invalidFields.length === 0;
}

function toFieldName(serverKey) {
  return serverKey.charAt(0).toLowerCase() + serverKey.slice(1);
}

export function showProblem(form, alertRegion, error) {
  const serverErrors = Object.entries(error.problem?.errors ?? {});
  const unmatchedMessages = serverErrors
    .filter(([key, messages]) => !setFieldError(form, toFieldName(key), messages.join(' ')))
    .flatMap(([, messages]) => messages);

  if (serverErrors.length === 0) {
    showAlert(alertRegion, error.message);
    return;
  }
  if (unmatchedMessages.length > 0) {
    showAlert(alertRegion, unmatchedMessages.join(' '));
  }
}

export function handleSubmit(form, alertRegion, send) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFieldErrors(form);
    clearAlert(alertRegion);
    if (!validateOnClient(form)) {
      return;
    }

    const submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;
    try {
      await send(new FormData(form));
    } catch (error) {
      if (!(error instanceof ApiError)) {
        throw error;
      }
      showProblem(form, alertRegion, error);
    } finally {
      submitButton.disabled = false;
    }
  });
}
