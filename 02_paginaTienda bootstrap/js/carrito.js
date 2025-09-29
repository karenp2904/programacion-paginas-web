// === FUNCIONES BÁSICAS ===
function getCart() {
  return JSON.parse(localStorage.getItem("carrito")) || [];
}

function saveCart(cart) {
  localStorage.setItem("carrito", JSON.stringify(cart));
}

// === AGREGAR AL CARRITO (productos.html) ===
document.addEventListener("DOMContentLoaded", () => {
  const addButtons = document.querySelectorAll(".add-to-cart");

  addButtons.forEach(button => {
    button.addEventListener("click", () => {
      const name = button.dataset.name;
      const price = parseInt(button.dataset.price);

      let cart = getCart();
      const existing = cart.find(item => item.name === name);

      if (existing) {
        existing.quantity++;
      } else {
        cart.push({ name, price, quantity: 1 });
      }

      saveCart(cart);
      alert(`${name} añadido al carrito`);
    });
  });

  // === MOSTRAR CARRITO (carrito.html) ===
  if (document.getElementById("carrito-body")) {
    renderCart();
  }
});

// === RENDER DEL CARRITO ===
function renderCart() {
  const cart = getCart();
  const tbody = document.getElementById("carrito-body");
  const totalSpan = document.getElementById("total");
  tbody.innerHTML = "";

  let total = 0;

  cart.forEach((item, index) => {
    const subtotal = item.price * item.quantity;
    total += subtotal;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.name}</td>
      <td>$${item.price.toLocaleString()}</td>
      <td>
        <input type="number" value="${item.quantity}" min="1" data-index="${index}" class="form-control cantidadInput">
      </td>
      <td>$${subtotal.toLocaleString()}</td>
      <td><button class="btn btn-danger btn-sm btnEliminar" data-index="${index}">✖</button></td>
    `;
    tbody.appendChild(tr);
  });

  totalSpan.textContent = `$${total.toLocaleString()}`;

  // Cambiar cantidades
  document.querySelectorAll(".cantidadInput").forEach(input => {
    input.addEventListener("change", e => {
      const idx = e.target.dataset.index;
      let cart = getCart();
      cart[idx].quantity = parseInt(e.target.value);
      saveCart(cart);
      renderCart();
    });
  });

  // Eliminar producto
  document.querySelectorAll(".btnEliminar").forEach(btn => {
    btn.addEventListener("click", e => {
      const idx = e.target.dataset.index;
      let cart = getCart();
      cart.splice(idx, 1);
      saveCart(cart);
      renderCart();
    });
  });
}
