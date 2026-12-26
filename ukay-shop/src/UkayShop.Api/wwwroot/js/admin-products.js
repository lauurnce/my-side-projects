import { api, ApiError } from './api.js';
import { el, formatPeso, showTableState } from './dom.js';
import { clearAlert, clearFieldErrors, handleSubmit, showAlert } from './forms.js';

const COLUMN_COUNT = 7;

const productRows = document.querySelector('#product-rows');
const pageAlert = document.querySelector('#alert');
const statusRegion = document.querySelector('#admin-status');
const productDialog = document.querySelector('#product-dialog');
const productForm = document.querySelector('#product-form');
const productDialogAlert = document.querySelector('#product-dialog-alert');
const deleteDialog = document.querySelector('#delete-dialog');
const deleteDialogAlert = document.querySelector('#delete-dialog-alert');

let categories = [];
let editedProductId = null;
let productToDelete = null;

function categoryIdFor(categoryName) {
  return categories.find((category) => category.name === categoryName)?.id ?? '';
}

function openProductDialog(product) {
  editedProductId = product?.id ?? null;
  document.querySelector('#product-dialog-heading').textContent = product ? 'Edit product' : 'Add product';
  productForm.reset();
  clearFieldErrors(productForm);
  clearAlert(productDialogAlert);
  if (product) {
    const fields = productForm.elements;
    fields.name.value = product.name;
    fields.categoryId.value = categoryIdFor(product.categoryName);
    fields.brand.value = product.brand ?? '';
    fields.size.value = product.size;
    fields.condition.value = product.condition;
    fields.price.value = product.price;
    fields.stock.value = product.stock;
    fields.imageUrl.value = product.imageUrl ?? '';
  }
  productDialog.showModal();
}

function openDeleteDialog(product) {
  productToDelete = product;
  clearAlert(deleteDialogAlert);
  document.querySelector('#delete-dialog-text').textContent =
    `${product.name} will be removed from the shop. This cannot be undone.`;
  deleteDialog.showModal();
}

function actionButton(text, className, onClick) {
  const button = el('button', { type: 'button', className: `button button-small ${className}`, textContent: text });
  button.addEventListener('click', onClick);
  return button;
}

function productRow(product) {
  const editButton = actionButton('Edit', 'button-quiet', () => openProductDialog(product));
  const deleteButton = actionButton('Delete', 'button-danger', () => openDeleteDialog(product));
  editButton.setAttribute('aria-label', `Edit ${product.name}`);
  deleteButton.setAttribute('aria-label', `Delete ${product.name}`);

  return el('tr', {},
    el('td', { textContent: product.name }),
    el('td', { textContent: product.categoryName }),
    el('td', { textContent: product.size }),
    el('td', { textContent: product.condition }),
    el('td', { className: 'numeric', textContent: formatPeso(product.price) }),
    el('td', { className: 'numeric', textContent: product.stock }),
    el('td', {}, el('div', { className: 'row-actions' }, editButton, deleteButton)));
}

async function loadProducts() {
  showTableState(productRows, COLUMN_COUNT, 'Loading products…');
  try {
    const products = await api.get('/api/products');
    if (products.length === 0) {
      showTableState(productRows, COLUMN_COUNT, 'No products yet. Add the first piece.');
      return;
    }
    productRows.replaceChildren(...products.map(productRow));
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }
    showTableState(productRows, COLUMN_COUNT, 'Products could not be loaded.');
    showAlert(pageAlert, error.message);
  }
}

async function loadCategories() {
  try {
    categories = await api.get('/api/categories');
    productForm.elements.categoryId.replaceChildren(...categories.map((category) =>
      el('option', { value: category.id, textContent: category.name })));
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }
    showAlert(pageAlert, error.message);
  }
}

function toProductRequest(formData) {
  const fields = Object.fromEntries(formData);
  return {
    categoryId: Number(fields.categoryId),
    name: fields.name,
    brand: fields.brand.trim() || null,
    size: fields.size,
    condition: fields.condition,
    price: Number(fields.price),
    stock: Number(fields.stock),
    imageUrl: fields.imageUrl.trim() || null
  };
}

async function saveProduct(formData) {
  const product = toProductRequest(formData);
  if (editedProductId === null) {
    await api.post('/api/products', product);
  } else {
    await api.put(`/api/products/${editedProductId}`, product);
  }
  productDialog.close();
  statusRegion.textContent = `Saved ${product.name}.`;
  await loadProducts();
}

async function deleteProduct() {
  await api.delete(`/api/products/${productToDelete.id}`);
  deleteDialog.close();
  statusRegion.textContent = `Deleted ${productToDelete.name}.`;
  await loadProducts();
}

export function startProducts() {
  handleSubmit(productForm, productDialogAlert, saveProduct);
  handleSubmit(document.querySelector('#delete-form'), deleteDialogAlert, deleteProduct);
  document.querySelector('#add-product').addEventListener('click', () => openProductDialog(null));
  loadCategories();
  loadProducts();
}
