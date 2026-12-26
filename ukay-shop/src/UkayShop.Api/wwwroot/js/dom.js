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

export function productPhoto(imageUrl, productName, lazy) {
  const frame = el('div', { className: 'photo' });
  if (!imageUrl) {
    return frame;
  }
  const image = el('img', { alt: productName, width: 700, height: 700, loading: lazy ? 'lazy' : 'eager', src: imageUrl });
  image.addEventListener('error', () => image.remove(), { once: true });
  frame.append(image);
  return frame;
}

export function statusBadge(status) {
  return el('span', { className: 'badge', 'data-status': status, textContent: status });
}
