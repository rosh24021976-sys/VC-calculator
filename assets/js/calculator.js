const products = [
  { id: 1, name: "Бесконтактный шампунь 1:40-1:60", price: 1873 },
  { id: 2, name: "Бесконтактный шампунь 1:70-1:100", price: 2206 },
  { id: 3, name: "Бесконтактный шампунь 1:30-1:50", price: 1522 },
  { id: 4, name: "Смазка многофункциональная 5л", price: 4949 },
  { id: 5, name: "Жидкость промывки бензиновых систем", price: 1174 },
  { id: 6, name: "Жидкость промывки дизельных систем", price: 969 },
  { id: 7, name: "Силиконовая смазка", price: 2285 },
  { id: 8, name: "Промывка двигателя", price: 361 },
  { id: 9, name: "Антифриз зелёный G11 1 кг", price: 369 },
  { id: 10, name: "Антифриз красный G12 1 кг", price: 373 },
  { id: 11, name: "Антифриз зелёный G11 5 кг", price: 1634 },
  { id: 12, name: "Антифриз красный G12 5 кг", price: 1645 },
  { id: 13, name: "Размораживатель стекол", price: 429 },
  { id: 14, name: "Чернитель шин", price: 598 },
  { id: 15, name: "Очиститель кондиционера", price: 455 },
  { id: 16, name: "Очиститель стекол", price: 314 },
  { id: 17, name: "Полироль пластика", price: 642 }
];

const STORAGE_KEY = "axiom-product-cart-v1";
let cart = loadCart();

const productListEl = document.getElementById("productList");
const cartEl = document.getElementById("cart");
const totalEl = document.getElementById("total");
const searchEl = document.getElementById("search");
const emptyHintEl = document.getElementById("emptyHint");
const clearBtn = document.getElementById("clearBtn");
const copyOrderBtn = document.getElementById("copyOrderBtn");

renderProducts();
renderCart();

searchEl.addEventListener("input", renderProducts);
clearBtn.addEventListener("click", clearCart);
copyOrderBtn.addEventListener("click", copyOrder);

function renderProducts() {
  const query = searchEl.value.trim().toLowerCase();
  const filtered = products.filter((item) => item.name.toLowerCase().includes(query));

  productListEl.innerHTML = "";
  if (filtered.length === 0) {
    productListEl.innerHTML = "<div class='product'>Ничего не найдено</div>";
    return;
  }

  filtered.forEach((item) => {
    const row = document.createElement("div");
    row.className = "product";
    row.innerHTML = `
      <span>${item.name}</span>
      <span class="price">${item.price} ₽</span>
      <button type="button" data-add-id="${item.id}">Добавить</button>
    `;
    productListEl.appendChild(row);
  });

  productListEl.querySelectorAll("[data-add-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const productId = Number(button.dataset.addId);
      addProduct(productId);
    });
  });
}

function addProduct(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      qty: 1
    });
  }

  saveCart();
  renderCart();
}

function changeQty(productId, delta) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((entry) => entry.id !== productId);
  }

  saveCart();
  renderCart();
}

function removeProduct(productId) {
  cart = cart.filter((entry) => entry.id !== productId);
  saveCart();
  renderCart();
}

function renderCart() {
  cartEl.innerHTML = "";
  let total = 0;

  cart.forEach((item) => {
    const sum = item.qty * item.price;
    total += sum;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.name}</td>
      <td>${item.price} ₽</td>
      <td>
        <div class="qty-wrap">
          <button class="secondary qty-btn" type="button" data-minus="${item.id}">-</button>
          <span>${item.qty}</span>
          <button class="secondary qty-btn" type="button" data-plus="${item.id}">+</button>
        </div>
      </td>
      <td>${sum} ₽</td>
      <td><button class="danger" type="button" data-remove="${item.id}">X</button></td>
    `;
    cartEl.appendChild(tr);
  });

  totalEl.textContent = String(total);
  emptyHintEl.style.display = cart.length === 0 ? "block" : "none";

  cartEl.querySelectorAll("[data-minus]").forEach((button) => {
    button.addEventListener("click", () => changeQty(Number(button.dataset.minus), -1));
  });
  cartEl.querySelectorAll("[data-plus]").forEach((button) => {
    button.addEventListener("click", () => changeQty(Number(button.dataset.plus), 1));
  });
  cartEl.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => removeProduct(Number(button.dataset.remove)));
  });
}

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && item.id && item.qty && item.price);
  } catch (error) {
    return [];
  }
}

function clearCart() {
  if (cart.length === 0) return;
  cart = [];
  saveCart();
  renderCart();
}

async function copyOrder() {
  if (cart.length === 0) {
    alert("Корзина пустая");
    return;
  }

  const lines = cart.map((item) => `${item.name} — ${item.qty} шт. (${item.qty * item.price} ₽)`);
  const total = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
  const text = `Заказ Аксиом:\n${lines.join("\n")}\nИтого: ${total} ₽`;

  try {
    await navigator.clipboard.writeText(text);
    alert("Текст заказа скопирован в буфер обмена");
  } catch (error) {
    alert("Не удалось скопировать автоматически. Скопируйте вручную:\n\n" + text);
  }
}
