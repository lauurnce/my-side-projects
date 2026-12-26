import { api } from './api.js';
import { handleSubmit } from './forms.js';
import { startPage } from './session.js';

const currentUser = await startPage();
if (currentUser) {
  location.replace('index.html');
}

handleSubmit(document.querySelector('#register-form'), document.querySelector('#alert'), async (formData) => {
  const account = Object.fromEntries(formData);
  await api.post('/api/auth/register', account);
  await api.post('/api/auth/login', { email: account.email, password: account.password });
  location.assign('index.html');
});
