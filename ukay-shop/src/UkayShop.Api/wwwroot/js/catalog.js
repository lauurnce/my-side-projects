import { api, ApiError } from './api.js';
import { addToCart, quantityInCart } from './cart.js';
import { el, formatPeso, productPhoto, showListState } from './dom.js';
import { clearAlert, showAlert } from './forms.js';
import { startPage } from './session.js';

const SEARCH_DELAY_MS = 250;
const ONE_SIZE = 'One Size';

const filters = document.querySelector('#filters');
const categoryChips = document.querySelector('#category');
const productList = document.querySelector('#products');
const alertRegion = document.querySelector('#alert');
const statusRegion = document.querySelector('#status');

let latestRequest = 0;
let searchTimer;

function stockState(product) {
  if (product.stock === 0) {
    return 'sold';
  }
  return product.stock === 1 ? 'last' : 'available';
}

function stockLabel(product) {
  if (product.stock === 0) {
    return 'Sold';
  }
  return product.stock === 1 ? 'Last piece' : `${product.stock} left`;
}

function refreshCartButton(button, product) {
  const allInCart = quantityInCart(product.id) >= product.stock;
  button.disabled = allInCart;
  if (product.stock === 0) {
    button.textContent = 'Sold';
    return;
  }
  button.textContent = allInCart ? 'All in your cart' : 'Add to cart';
}

function productCard(product, lazy) {
  const size = product.size === ONE_SIZE ? ONE_SIZE : `Size ${product.size}`;
  const details = [product.brand, size, product.condition].filter(Boolean).join(', ');
  const pieceNumber = String(product.id).padStart(2, '0');
  const button = el('button', { type: 'button', className: 'button' });
  refreshCartButton(button, product);
  button.addEventListener('click', () => {
    addToCart(product);
    refreshCartButton(button, product);
    statusRegion.textContent = `${product.name} added to your cart.`;
  });

  return el('li', { className: 'product-card', 'data-stock-state': stockState(product) },
    productPhoto(product.imageUrl, product.name, lazy),
    el('p', { className: 'piece-row' },
      el('span', { textContent: `Piece ${pieceNumber}` }),
      el('span', { className: 'product-stock', textContent: stockLabel(product) })),
    el('h2', { textContent: product.name }),
    el('p', { className: 'product-meta', textContent: details }),
    el('p', { className: 'product-price', textContent: formatPeso(product.price) }),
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
    categoryChips.append(...categories.map((category) =>
      el('label', { className: 'chip' },
        el('input', { type: 'radio', name: 'categoryId', value: category.id }),
        el('span', { textContent: category.name }))));
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }
    showAlert(alertRegion, error.message);
  }
}

filters.addEventListener('submit', (event) => event.preventDefault());
categoryChips.addEventListener('change', loadProducts);
document.querySelector('#search').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadProducts, SEARCH_DELAY_MS);
});

await startPage();
loadCategories();
loadProducts();
