// Typesetting helpers: make a DOM node with a class, and touch its text or class only when the value changes.
export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

export function put(parent, ...kids) {
  for (const kid of kids) parent.appendChild(kid);
  return parent;
}

export function setText(node, text) {
  if (node._set !== text) {
    node._set = text;
    node.textContent = text;
  }
}

export function setFlag(node, name, on) {
  const key = '_f' + name;
  if (node[key] !== on) {
    node[key] = on;
    node.classList.toggle(name, !!on);
  }
}
