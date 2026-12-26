import { startOrders } from './admin-orders.js';
import { startProducts } from './admin-products.js';
import { startPage } from './session.js';

for (const button of document.querySelectorAll('[data-close-dialog]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

if (await startPage({ requiredRole: 'Admin' })) {
  startProducts();
  startOrders();
}
