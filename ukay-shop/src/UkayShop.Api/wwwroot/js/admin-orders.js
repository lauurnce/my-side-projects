import { api, ApiError } from './api.js';
import { el, formatDate, formatPeso, showTableState, statusBadge } from './dom.js';
import { clearAlert, clearFieldErrors, handleSubmit, showAlert } from './forms.js';

const COLUMN_COUNT = 7;

const STATUS_MOVES = {
  Pending: [{ label: 'Cancel order', status: 'Cancelled' }],
  Confirmed: [{ label: 'Mark shipped', status: 'Shipped' }, { label: 'Cancel order', status: 'Cancelled' }],
  Shipped: [{ label: 'Mark delivered', status: 'Delivered' }]
};

const orderRows = document.querySelector('#order-rows');
const statusFilter = document.querySelector('#order-status-filter');
const pageAlert = document.querySelector('#alert');
const statusRegion = document.querySelector('#admin-status');
const paymentDialog = document.querySelector('#payment-dialog');
const paymentForm = document.querySelector('#payment-form');
const paymentDialogAlert = document.querySelector('#payment-dialog-alert');

let orderToConfirm = null;

function openPaymentDialog(order) {
  orderToConfirm = order;
  paymentForm.reset();
  clearFieldErrors(paymentForm);
  clearAlert(paymentDialogAlert);
  document.querySelector('#payment-dialog-heading').textContent = `Confirm payment for order #${order.id}`;
  paymentDialog.showModal();
}

async function changeStatus(order, status, actions) {
  const buttons = [...actions.querySelectorAll('button')];
  clearAlert(pageAlert);
  buttons.forEach((button) => { button.disabled = true; });
  try {
    await api.patch(`/api/orders/${order.id}/status`, { status });
    statusRegion.textContent = `Order #${order.id} is now ${status}.`;
    await loadOrders();
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }
    buttons.forEach((button) => { button.disabled = false; });
    showAlert(pageAlert, error.message);
  }
}

function actionButton(label, order, className, onClick) {
  const button = el('button', { type: 'button', className: `button button-small ${className}`, textContent: label });
  button.setAttribute('aria-label', `${label}, order #${order.id}`);
  button.addEventListener('click', onClick);
  return button;
}

function orderActions(order) {
  const actions = el('div', { className: 'row-actions' });
  if (order.status === 'Pending') {
    actions.append(actionButton('Confirm payment', order, '', () => openPaymentDialog(order)));
  }
  for (const move of STATUS_MOVES[order.status] ?? []) {
    const className = move.status === 'Cancelled' ? 'button-danger' : 'button-quiet';
    actions.append(actionButton(move.label, order, className, () => changeStatus(order, move.status, actions)));
  }
  if (actions.childElementCount === 0) {
    actions.textContent = 'No actions left';
  }
  return actions;
}

function orderRow(order) {
  return el('tr', {},
    el('td', { textContent: `#${order.id}` }),
    el('td', { textContent: order.customerName }),
    el('td', { textContent: formatDate(order.orderDate) }),
    el('td', { className: 'numeric', textContent: order.totalItems }),
    el('td', { className: 'numeric', textContent: formatPeso(order.totalAmount) }),
    el('td', {}, statusBadge(order.status)),
    el('td', {}, orderActions(order)));
}

async function loadOrders() {
  const query = new URLSearchParams();
  if (statusFilter.value) {
    query.set('status', statusFilter.value);
  }

  showTableState(orderRows, COLUMN_COUNT, 'Loading orders…');
  try {
    const orders = await api.get(`/api/orders?${query}`);
    if (orders.length === 0) {
      showTableState(orderRows, COLUMN_COUNT, 'No orders with this status.');
      return;
    }
    orderRows.replaceChildren(...orders.map(orderRow));
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }
    showTableState(orderRows, COLUMN_COUNT, 'Orders could not be loaded.');
    showAlert(pageAlert, error.message);
  }
}

async function confirmPayment(formData) {
  await api.post(`/api/orders/${orderToConfirm.id}/confirm-payment`, Object.fromEntries(formData));
  paymentDialog.close();
  statusRegion.textContent = `Payment confirmed for order #${orderToConfirm.id}.`;
  await loadOrders();
}

export function startOrders() {
  handleSubmit(paymentForm, paymentDialogAlert, confirmPayment);
  statusFilter.addEventListener('change', () => {
    clearAlert(pageAlert);
    loadOrders();
  });
  loadOrders();
}
