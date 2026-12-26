import { api, ApiError } from './api.js';
import { clearCart, readCart, removeFromCart, setQuantity, writeCart } from './cart.js';
import { el, formatPeso, productPhoto, showListState } from './dom.js';
import { handleSubmit, showAlert } from './forms.js';
import { startPage } from './session.js';

const STOCK_CONFLICT = 409;

const cartList = document.querySelector('#cart-items');
const totalLine = document.querySelector('#cart-total-line');
const totalAmount = document.querySelector('#cart-total');
const alertRegion = document.querySelector('#alert');
const statusRegion = document.querySelector('#status');
const checkoutSection = document.querySelector('#checkout');
const checkoutNote = document.querySelector('#checkout-note');
const checkoutForm = document.querySelector('#checkout-form');

let currentUser = null;

function cartTotal(items) {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}

function clampQuantity(value, stock) {
  const quantity = Number.parseInt(value, 10);
  if (Number.isNaN(quantity) || quantity < 1) {
    return 1;
  }
  return Math.min(quantity, stock);
}

function cartRow(item, index) {
  const inputId = `quantity-${item.productId}`;
  const quantityInput = el('input', { type: 'number', id: inputId, min: 1, max: item.stock, value: item.quantity });
  quantityInput.addEventListener('change', () => {
    setQuantity(item.productId, clampQuantity(quantityInput.value, item.stock));
    renderCart();
  });

  const removeButton = el('button', { type: 'button', className: 'button button-quiet button-small', textContent: 'Remove' });
  removeButton.setAttribute('aria-label', `Remove ${item.name}`);
  removeButton.addEventListener('click', () => {
    removeFromCart(item.productId);
    renderCart();
  });

  return el('li', { className: 'cart-item' },
    productPhoto(item.imageUrl, item.name, index > 0),
    el('div', {},
      el('h2', { textContent: item.name }),
      el('p', { className: 'product-meta', textContent: `${formatPeso(item.price)} each, ${item.stock} in stock` })),
    el('div', { className: 'cart-item-controls' },
      el('label', { htmlFor: inputId, textContent: 'Quantity' }),
      quantityInput,
      removeButton,
      el('p', { className: 'cart-item-total', textContent: formatPeso(item.price * item.quantity) })));
}

function renderCheckout(user, hasItems) {
  checkoutSection.hidden = !hasItems;
  checkoutForm.hidden = user?.role !== 'Customer';
  checkoutNote.hidden = !checkoutForm.hidden;
  if (!user) {
    checkoutNote.replaceChildren(el('a', { href: 'login.html?next=cart.html', textContent: 'Log in to place this order' }));
    return;
  }
  checkoutNote.textContent = 'Admin accounts cannot place orders. Log in as a customer to check out.';
}

function renderCart() {
  const items = readCart();
  renderCheckout(currentUser, items.length > 0);
  totalLine.hidden = items.length === 0;
  totalAmount.textContent = formatPeso(cartTotal(items));
  if (items.length === 0) {
    showListState(cartList, 'Your cart is empty. Add pieces from the shop to check out.');
    return;
  }
  cartList.replaceChildren(...items.map(cartRow));
}

function refreshItem(item, product) {
  return {
    ...item,
    name: product.name,
    price: product.price,
    stock: product.stock,
    imageUrl: product.imageUrl,
    quantity: Math.min(item.quantity, product.stock)
  };
}

async function syncCartWithShop() {
  if (readCart().length === 0) {
    renderCart();
    return;
  }

  showListState(cartList, 'Checking current stock…');
  try {
    const products = new Map((await api.get('/api/products')).map((product) => [product.id, product]));
    const items = readCart();
    const available = items.filter((item) => products.get(item.productId)?.stock > 0);
    const removedNames = items.filter((item) => !available.includes(item)).map((item) => item.name);
    writeCart(available.map((item) => refreshItem(item, products.get(item.productId))));
    statusRegion.textContent = removedNames.length > 0
      ? `Removed because they sold out: ${removedNames.join(', ')}.`
      : '';
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }
    showAlert(alertRegion, error.message);
  }
  renderCart();
}

function showOrderPlaced(order) {
  document.querySelector('#cart-layout').hidden = true;
  statusRegion.textContent = '';
  document.querySelector('#order-placed-text').textContent =
    `Order #${order.id} is in for ${formatPeso(order.payment.amount)}, paid by ${order.payment.method}.`;
  document.querySelector('#order-placed-link').href = `orders.html?order=${order.id}`;
  const placedSection = document.querySelector('#order-placed');
  placedSection.hidden = false;
  placedSection.querySelector('h2').tabIndex = -1;
  placedSection.querySelector('h2').focus();
}

async function placeOrder(formData) {
  const { shippingAddress, paymentMethod } = Object.fromEntries(formData);
  const items = readCart().map(({ productId, quantity }) => ({ productId, quantity }));
  try {
    const order = await api.post('/api/orders', { shippingAddress, paymentMethod, items });
    clearCart();
    showOrderPlaced(order);
  } catch (error) {
    if (error instanceof ApiError && error.status === STOCK_CONFLICT) {
      await syncCartWithShop();
    }
    throw error;
  }
}

handleSubmit(checkoutForm, alertRegion, placeOrder);
currentUser = await startPage();
syncCartWithShop();
