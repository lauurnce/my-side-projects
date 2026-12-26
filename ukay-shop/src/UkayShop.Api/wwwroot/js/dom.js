const PLACEHOLDER_IMAGE = 'images/placeholder.svg';

const pesoFormat = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });
const dateFormat = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short' });

export function el(tag, properties = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(properties)) {
    if (name in node) {
      node[name] = value;
    } else {
      node.setAttribute(name, value);
    }
  }
  node.append(...children);
  return node;
}

export function formatPeso(amount) {
  return pesoFormat.format(amount);
}

export function formatDate(isoDate) {
  return dateFormat.format(new Date(isoDate));
}

export function showListState(list, message) {
  list.replaceChildren(el('li', { className: 'list-state', textContent: message }));
}

export function showTableState(tableBody, columnCount, message) {
  const cell = el('td', { className: 'list-state', colSpan: columnCount, textContent: message });
  tableBody.replaceChildren(el('tr', {}, cell));
}

export function productImage(imageUrl, productName) {
  const image = el('img', { src: imageUrl || PLACEHOLDER_IMAGE, alt: productName, loading: 'lazy' });
  image.addEventListener('error', () => {
    image.src = PLACEHOLDER_IMAGE;
  }, { once: true });
  return image;
}

export function statusBadge(status) {
  return el('span', { className: 'badge', 'data-status': status, textContent: status });
}
