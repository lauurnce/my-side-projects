import { api, ApiError } from './api.js';
import { CART_CHANGE_EVENT, cartCount } from './cart.js';
import { el } from './dom.js';

const LOCAL_PAGE = /^[a-z]+\.html(\?[\w=&-]*)?$/;

async function loadCurrentUser() {
  try {
    return await api.get('/api/auth/me');
  } catch (error) {
    if (error instanceof ApiError) {
      return null;
    }
    throw error;
  }
}

function currentPage() {
  return location.pathname.split('/').pop() || 'index.html';
}

function navLink(href, text) {
  const link = el('a', { href, textContent: text });
  if (href === currentPage()) {
    link.setAttribute('aria-current', 'page');
  }
  return el('li', {}, link);
}

function cartLabel() {
  const count = cartCount();
  return count > 0 ? `Cart (${count})` : 'Cart';
}

async function logOut() {
  await api.post('/api/auth/logout');
  location.assign('index.html');
}

function renderNavigation(user) {
  const cartItem = navLink('cart.html', cartLabel());
  document.addEventListener(CART_CHANGE_EVENT, () => {
    cartItem.firstChild.textContent = cartLabel();
  });

  const items = [navLink('index.html', 'Shop'), cartItem];
  if (user?.role === 'Customer') {
    items.push(navLink('orders.html', 'My orders'));
  }
  if (user?.role === 'Admin') {
    items.push(navLink('admin.html', 'Admin'));
  }
  if (user) {
    const logOutButton = el('button', { type: 'button', className: 'link-button', textContent: 'Log out' });
    logOutButton.addEventListener('click', logOut);
    items.push(el('li', { className: 'nav-user', textContent: user.name }), el('li', {}, logOutButton));
  } else {
    items.push(navLink('login.html', 'Log in'), navLink('register.html', 'Register'));
  }

  document.querySelector('#site-nav ul').replaceChildren(...items);
}

export function nextPage(fallback) {
  const next = new URLSearchParams(location.search).get('next');
  return next && LOCAL_PAGE.test(next) ? next : fallback;
}

export async function startPage({ requiredRole } = {}) {
  const user = await loadCurrentUser();

  if (requiredRole && !user) {
    location.replace(`login.html?next=${encodeURIComponent(currentPage() + location.search)}`);
    return null;
  }
  if (requiredRole && user.role !== requiredRole) {
    location.replace(user.role === 'Admin' ? 'admin.html' : 'index.html');
    return null;
  }

  renderNavigation(user);
  return user;
}
