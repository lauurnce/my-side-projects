import { api, ApiError } from './api.js';
import { el, formatDate, formatPeso, showListState, statusBadge } from './dom.js';
import { clearAlert, showAlert } from './forms.js';
import { startPage } from './session.js';

const orderList = document.querySelector('#orders');
const detailHeading = document.querySelector('#order-detail-heading');
const detailBody = document.querySelector('#order-detail');
const alertRegion = document.querySelector('#alert');

function detailState(message) {
  detailBody.replaceChildren(el('p', { className: 'list-state', textContent: message }));
}

function definitionList(entries) {
  const rows = entries.flatMap(([term, value]) => [el('dt', { textContent: term }), el('dd', {}, value)]);
  return el('dl', { className: 'detail-grid' }, ...rows);
}

function lineItem(item) {
  return el('li', {},
    el('span', { textContent: `${item.quantity} × ${item.productName}` }),
    el('span', { textContent: formatPeso(item.quantity * item.unitPrice) }));
}

function renderDetail(order) {
  const payment = order.payment;
  detailHeading.textContent = `Order #${order.id}`;
  detailBody.replaceChildren(
    definitionList([
      ['Status', statusBadge(order.status)],
      ['Placed', formatDate(order.orderDate)],
      ['Ship to', order.shippingAddress]
    ]),
    el('h3', { textContent: 'Items' }),
    el('ul', { className: 'line-items' }, ...order.items.map(lineItem)),
    el('h3', { textContent: 'Payment' }),
    definitionList([
      ['Method', payment.method],
      ['Amount', formatPeso(payment.amount)],
      ['Status', payment.status],
      ['Reference', payment.referenceNumber ?? 'None yet'],
      ['Paid on', payment.paymentDate ? formatDate(payment.paymentDate) : 'Not paid yet']
    ]));
}

async function selectOrder(orderId) {
  for (const button of orderList.querySelectorAll('button')) {
    button.setAttribute('aria-current', String(Number(button.dataset.orderId) === orderId));
  }

  clearAlert(alertRegion);
  detailHeading.textContent = 'Order detail';
  detailState('Loading order…');
  try {
    renderDetail(await api.get(`/api/orders/${orderId}`));
    detailHeading.focus();
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }
    detailState('This order could not be loaded.');
    showAlert(alertRegion, error.message);
  }
}

function orderButton(order) {
  const button = el('button', { type: 'button', className: 'order-button', 'data-order-id': order.id },
    el('strong', { textContent: `Order #${order.id}` }),
    statusBadge(order.status),
    el('span', { className: 'order-date', textContent: `${formatDate(order.orderDate)}, ${order.totalItems} items` }),
    el('span', { textContent: formatPeso(order.totalAmount) }));
  button.addEventListener('click', () => selectOrder(order.id));
  return el('li', {}, button);
}

async function loadOrders() {
  showListState(orderList, 'Loading your orders…');
  try {
    const orders = await api.get('/api/orders/mine');
    if (orders.length === 0) {
      showListState(orderList, 'No orders yet. Pieces you check out appear here.');
      return;
    }
    orderList.replaceChildren(...orders.map(orderButton));

    const requestedOrder = Number(new URLSearchParams(location.search).get('order'));
    if (orders.some((order) => order.id === requestedOrder)) {
      selectOrder(requestedOrder);
    }
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }
    showListState(orderList, 'Your orders could not be loaded.');
    showAlert(alertRegion, error.message);
  }
}

if (await startPage({ requiredRole: 'Customer' })) {
  loadOrders();
}
