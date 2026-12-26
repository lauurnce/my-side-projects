import { api, ApiError } from './api.js';
import { addToCart, quantityInCart } from './cart.js';
import { el, formatPeso, productPhoto, showListState } from './dom.js';
import { clearAlert, showAlert } from './forms.js';
import { startPage } from './session.js';

const SEARCH_DELAY_MS = 250;
const ONE_SIZE = 'One Size';

const filters = document.querySelector('#filters');
const categorySelect = document.querySelector('#category');
const productList = document.querySelector('#products');
const alertRegion = document.querySelector('#alert');
const statusRegion = document.querySelector('#status');

let latestRequest = 0;
let searchTimer;

function stockLabel(product) {
  if (product.stock === 0) {
    return 'Sold out';
  }
  return `${product.stock} left`;
}

function refreshCartButton(button, product) {
  const allInCart = quantityInCart(product.id) >= product.stock;
  button.disabled = allInCart;
  if (product.stock === 0) {
    button.textContent = 'Sold out';
    return;
  }
  button.textContent = allInCart ? 'All in your cart' : 'Add to cart';
}

function productCard(product, lazy) {
  const size = product.size === ONE_SIZE ? ONE_SIZE : `Size ${product.size}`;
  const details = [product.brand, size, product.condition].filter(Boolean).join(', ');
  const button = el('button', { type: 'button', className: 'button' });
  refreshCartButton(button, product);
  button.addEventListener('click', () => {
    addToCart(product);
    refreshCartButton(button, product);
    statusRegion.textContent = `${product.name} added to your cart.`;
  });

  return el('li', { className: 'product-card' },
    el('div', { className: 'product-photo' },
      productPhoto(product.imageUrl, product.name, lazy),
      el('p', { className: 'price-tag', textContent: formatPeso(product.price) })),
    el('h2', { textContent: product.name }),
    el('p', { className: 'product-meta', textContent: details }),
    el('p', { className: 'product-stock', textContent: stockLabel(product) }),
    button);
}

async function loadProducts() {
  const request = ++latestRequest;
  const query = new URLSearchParams();
  const { search, categoryId } = Object.fromEntries(new FormData(filters));
  if (search.trim()) {
    query.set('search', search.trim());
  }
  if (categoryId) {
    query.set('categoryId', categoryId);
  }

  clearAlert(alertRegion);
  showListState(productList, 'Loading products…');
  try {
    const products = await api.get(`/api/products?${query}`);
    if (request !== latestRequest) {
      return;
    }
    if (products.length === 0) {
      showListState(productList, 'No products match. Clear the search or pick another category.');
      return;
    }
    const firstRowLength = getComputedStyle(productList).gridTemplateColumns.split(' ').length;
    productList.replaceChildren(...products.map((product, index) => productCard(product, index >= firstRowLength)));
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }
    showListState(productList, 'Products could not be loaded.');
    showAlert(alertRegion, error.message);
  }
}

async function loadCategories() {
  try {
    const categories = await api.get('/api/categories');
    categorySelect.append(...categories.map((category) =>
      el('option', { value: category.id, textContent: category.name })));
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }
    showAlert(alertRegion, error.message);
  }
}

filters.addEventListener('submit', (event) => event.preventDefault());
categorySelect.addEventListener('change', loadProducts);
document.querySelector('#search').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadProducts, SEARCH_DELAY_MS);
});

await startPage();
loadCategories();
loadProducts();
