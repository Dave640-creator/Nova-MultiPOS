const products = [
  { id: 1, name: "Classic Burger", price: 65, category: "food", icon: "🍔" },
  { id: 2, name: "Cheesy Fries", price: 45, category: "food", icon: "🍟" },
  { id: 3, name: "Chicken Meal", price: 120, category: "food", icon: "🍗" },
  { id: 4, name: "Milk Tea", price: 89, category: "drinks", icon: "🧋" },
  { id: 5, name: "Iced Coffee", price: 75, category: "drinks", icon: "☕" },
  { id: 6, name: "Lemonade", price: 50, category: "drinks", icon: "🍋" },
  { id: 7, name: "Notebook", price: 35, category: "school", icon: "📓" },
  { id: 8, name: "Ballpen", price: 15, category: "school", icon: "🖊️" },
  { id: 9, name: "Folder", price: 20, category: "school", icon: "📁" },
  { id: 10, name: "Printing", price: 5, category: "services", icon: "🖨️" },
  { id: 11, name: "Photo Edit", price: 50, category: "services", icon: "🎨" },
  { id: 12, name: "Rush Layout", price: 150, category: "services", icon: "⚡" },
  { id: 13, name: "Canva Pro", price: 80, category: "digital", icon: "💜" },
  { id: 14, name: "CapCut Pro", price: 60, category: "digital", icon: "🎬" },
  { id: 15, name: "Microsoft 365", price: 99, category: "digital", icon: "💻" }
];

let cart = JSON.parse(localStorage.getItem("novaCart")) || [];
let sales = JSON.parse(localStorage.getItem("novaSales")) || [];
let heldOrders = JSON.parse(localStorage.getItem("novaHeldOrders")) || [];
let currentCategory = "all";

const productList = document.getElementById("productList");
const cartItems = document.getElementById("cartItems");
const searchInput = document.getElementById("searchInput");
const discountSelect = document.getElementById("discountSelect");
const paymentMethod = document.getElementById("paymentMethod");
const amountReceived = document.getElementById("amountReceived");
const cashierInput = document.getElementById("cashierInput");
const customerName = document.getElementById("customerName");
const receiptOutput = document.getElementById("receiptOutput");

function money(value) {
  return Number(value).toFixed(2);
}

function saveData() {
  localStorage.setItem("novaCart", JSON.stringify(cart));
  localStorage.setItem("novaSales", JSON.stringify(sales));
  localStorage.setItem("novaHeldOrders", JSON.stringify(heldOrders));
}

function updateClock() {
  document.getElementById("dateTime").textContent = new Date().toLocaleString();
}

function setCashierName() {
  const name = cashierInput.value.trim() || "Dave";
  document.getElementById("cashierName").textContent = name;
}

function getFilteredProducts() {
  const keyword = searchInput.value.toLowerCase();

  return products.filter(product => {
    const matchesCategory = currentCategory === "all" || product.category === currentCategory;
    const matchesSearch = product.name.toLowerCase().includes(keyword);
    return matchesCategory && matchesSearch;
  });
}

function renderProducts() {
  const filtered = getFilteredProducts();
  document.getElementById("productCounter").textContent = `${filtered.length} items`;
  productList.innerHTML = "";

  filtered.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div class="icon">${product.icon}</div>
      <h3>${product.name}</h3>
      <small>${product.category.toUpperCase()}</small>
      <p>₱${money(product.price)}</p>
    `;
    card.addEventListener("click", () => addToCart(product.id));
    productList.appendChild(card);
  });
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateCart();
}

function changeQuantity(id, type) {
  const item = cart.find(product => product.id === id);
  if (!item) return;

  if (type === "add") item.quantity += 1;
  if (type === "minus") item.quantity -= 1;

  if (item.quantity <= 0) {
    cart = cart.filter(product => product.id !== id);
  }

  updateCart();
}

function removeItem(id) {
  cart = cart.filter(item => item.id !== id);
  updateCart();
}

function calculateTotals() {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.05;
  const discountRate = Number(discountSelect.value);
  const discount = subtotal * (discountRate / 100);
  const total = subtotal + tax - discount;
  const received = Number(amountReceived.value || 0);
  const change = Math.max(received - total, 0);

  return { subtotal, tax, discount, total, received, change };
}

function updateCart() {
  if (cart.length === 0) {
    cartItems.className = "cart-items empty";
    cartItems.textContent = "No items added yet.";
  } else {
    cartItems.className = "cart-items";
    cartItems.innerHTML = "";

    cart.forEach(item => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div>
          <h4>${item.name}</h4>
          <small>₱${money(item.price)} each</small>
          <div class="qty-controls">
            <button onclick="changeQuantity(${item.id}, 'minus')">−</button>
            <strong>${item.quantity}</strong>
            <button onclick="changeQuantity(${item.id}, 'add')">+</button>
            <button class="remove-btn" onclick="removeItem(${item.id})">Remove</button>
          </div>
        </div>
        <strong>₱${money(item.price * item.quantity)}</strong>
      `;
      cartItems.appendChild(row);
    });
  }

  const totals = calculateTotals();
  document.getElementById("subtotal").textContent = money(totals.subtotal);
  document.getElementById("tax").textContent = money(totals.tax);
  document.getElementById("discount").textContent = money(totals.discount);
  document.getElementById("total").textContent = money(totals.total);
  document.getElementById("changeAmount").textContent = money(totals.change);

  saveData();
  renderDashboard();
}

function clearCart() {
  cart = [];
  customerName.value = "";
  amountReceived.value = "";
  updateCart();
}

function generateReceipt(transaction) {
  let receipt = "========= NOVA MULTIPOS =========\n";
  receipt += `Receipt No: ${transaction.id}\n`;
  receipt += `Date: ${transaction.date}\n`;
  receipt += `Cashier: ${transaction.cashier}\n`;
  receipt += `Customer: ${transaction.customer}\n`;
  receipt += `Payment: ${transaction.payment}\n`;
  receipt += "---------------------------------\n";

  transaction.items.forEach(item => {
    receipt += `${item.name} x${item.quantity} - ₱${money(item.price * item.quantity)}\n`;
  });

  receipt += "---------------------------------\n";
  receipt += `Subtotal: ₱${money(transaction.subtotal)}\n`;
  receipt += `Tax: ₱${money(transaction.tax)}\n`;
  receipt += `Discount: -₱${money(transaction.discount)}\n`;
  receipt += `TOTAL: ₱${money(transaction.total)}\n`;
  receipt += `Received: ₱${money(transaction.received)}\n`;
  receipt += `Change: ₱${money(transaction.change)}\n`;
  receipt += "---------------------------------\n";
  receipt += "Thank you! Please come again.";

  return receipt;
}

function checkout() {
  if (cart.length === 0) {
    alert("Cart is empty.");
    return;
  }

  const totals = calculateTotals();

  if (totals.received < totals.total) {
    alert("Amount received is not enough.");
    return;
  }

  const transaction = {
    id: "POS-" + Date.now(),
    date: new Date().toLocaleString(),
    cashier: document.getElementById("cashierName").textContent,
    customer: customerName.value.trim() || "Walk-in Customer",
    payment: paymentMethod.value,
    items: cart.map(item => ({ ...item })),
    ...totals
  };

  sales.unshift(transaction);
  receiptOutput.textContent = generateReceipt(transaction);
  clearCart();
  saveData();
  renderDashboard();
}

function holdOrder() {
  if (cart.length === 0) {
    alert("No order to hold.");
    return;
  }

  heldOrders.push({
    id: "HOLD-" + Date.now(),
    customer: customerName.value.trim() || "Unnamed Customer",
    items: cart.map(item => ({ ...item })),
    date: new Date().toLocaleString()
  });

  clearCart();
  saveData();
  renderDashboard();
  alert("Order held successfully.");
}

function renderDashboard() {
  const todayTotal = sales.reduce((sum, sale) => sum + sale.total, 0);
  document.getElementById("todaySales").textContent = money(todayTotal);
  document.getElementById("transactionCount").textContent = sales.length;
  document.getElementById("heldCount").textContent = heldOrders.length;

  const salesHistory = document.getElementById("salesHistory");

  if (sales.length === 0 && heldOrders.length === 0) {
    salesHistory.className = "history-list empty";
    salesHistory.textContent = "No sales yet.";
    return;
  }

  salesHistory.className = "history-list";
  salesHistory.innerHTML = "";

  heldOrders.forEach(order => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = `
      <strong>Held Order</strong>
      <small>${order.customer} • ${order.date}</small>
      <small>${order.items.length} item type(s)</small>
      <button class="mini-btn" onclick="resumeHeldOrder('${order.id}')">Resume</button>
    `;
    salesHistory.appendChild(item);
  });

  sales.slice(0, 8).forEach(sale => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = `
      <strong>₱${money(sale.total)}</strong>
      <small>${sale.customer} • ${sale.payment}</small>
      <small>${sale.date}</small>
    `;
    item.addEventListener("click", () => {
      receiptOutput.textContent = generateReceipt(sale);
    });
    salesHistory.appendChild(item);
  });
}

function resumeHeldOrder(id) {
  const order = heldOrders.find(item => item.id === id);
  if (!order) return;

  if (cart.length > 0 && !confirm("Replace current cart with held order?")) {
    return;
  }

  cart = order.items.map(item => ({ ...item }));
  customerName.value = order.customer;
  heldOrders = heldOrders.filter(item => item.id !== id);
  updateCart();
}

function clearHistory() {
  if (confirm("Clear all sales history and held orders?")) {
    sales = [];
    heldOrders = [];
    saveData();
    renderDashboard();
  }
}

function printReceipt() {
  if (receiptOutput.textContent === "No transaction yet.") {
    alert("No receipt to print.");
    return;
  }
  window.print();
}

document.querySelectorAll(".category-list button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category-list button").forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    currentCategory = button.dataset.category;
    renderProducts();
  });
});

searchInput.addEventListener("input", renderProducts);
discountSelect.addEventListener("change", updateCart);
amountReceived.addEventListener("input", updateCart);
cashierInput.addEventListener("input", setCashierName);
document.getElementById("clearCartBtn").addEventListener("click", clearCart);
document.getElementById("checkoutBtn").addEventListener("click", checkout);
document.getElementById("holdOrderBtn").addEventListener("click", holdOrder);
document.getElementById("newOrderBtn").addEventListener("click", clearCart);
document.getElementById("clearHistoryBtn").addEventListener("click", clearHistory);
document.getElementById("printBtn").addEventListener("click", printReceipt);

setInterval(updateClock, 1000);
updateClock();
setCashierName();
renderProducts();
updateCart();
renderDashboard();
