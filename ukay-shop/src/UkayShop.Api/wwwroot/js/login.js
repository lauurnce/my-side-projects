import { api } from './api.js';
import { handleSubmit } from './forms.js';
import { nextPage, startPage } from './session.js';

function homeFor(user) {
  return user.role === 'Admin' ? 'admin.html' : 'index.html';
}

handleSubmit(document.querySelector('#login-form'), document.querySelector('#alert'), async (formData) => {
  const user = await api.post('/api/auth/login', Object.fromEntries(formData));
  location.assign(nextPage(homeFor(user)));
});

const currentUser = await startPage();
if (currentUser) {
  location.replace(homeFor(currentUser));
}
