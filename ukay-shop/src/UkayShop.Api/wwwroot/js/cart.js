const STORAGE_KEY = 'ukay-shop-cart';
export const CART_CHANGE_EVENT = 'cart-change';

export function readCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

export function writeCart(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  document.dispatchEvent(new CustomEvent(CART_CHANGE_EVENT));
}

export function cartCount() {
  return readCart().reduce((count, item) => count + item.quantity, 0);
}

export function quantityInCart(productId) {
  return readCart().find((item) => item.productId === productId)?.quantity ?? 0;
}

export function addToCart(product) {
  const items = readCart();
  const existing = items.find((item) => item.productId === product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    items.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl,
      quantity: 1
    });
  }
  writeCart(items);
}

export function setQuantity(productId, quantity) {
  const items = readCart();
  items.find((item) => item.productId === productId).quantity = quantity;
  writeCart(items);
}

export function removeFromCart(productId) {
  writeCart(readCart().filter((item) => item.productId !== productId));
}

export function clearCart() {
  writeCart([]);
}
