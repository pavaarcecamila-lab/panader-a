// --- Lógica del Prototipo - Panadería La Esperanza --- //

// 1. BASE DE DATOS MOCK (INICIALIZACIÓN EN LOCALSTORAGE)
const DEFAULT_PRODUCTS = [
  { id: "P-101", name: "Concha de Vainilla", price: 15.00, stock: 45 },
  { id: "P-102", name: "Bolillo Calientito", price: 5.00, stock: 120 },
  { id: "P-103", name: "Croissant de Mantequilla", price: 22.00, stock: 8 }, // Bajo stock
  { id: "P-104", name: "Oreja de Hojaldre", price: 18.00, stock: 35 },
  { id: "P-105", name: "Pastel de Tres Leches (Medio)", price: 280.00, stock: 3 }, // Bajo stock
  { id: "P-106", name: "Dona de Chocolate", price: 14.00, stock: 0 }, // Agotado
  { id: "P-107", name: "Baguette Artesanal", price: 30.00, stock: 15 }
];

const DEFAULT_SALES = [
  {
    id: "V-1001",
    date: "2026-05-22T08:30:00",
    seller: "Administrador",
    items: [
      { name: "Concha de Vainilla", qty: 2, price: 15.00, total: 30.00 },
      { name: "Bolillo Calientito", qty: 10, price: 5.00, total: 50.00 }
    ],
    total: 80.00
  },
  {
    id: "V-1002",
    date: "2026-05-22T09:15:00",
    seller: "Cajero",
    items: [
      { name: "Croissant de Mantequilla", qty: 2, price: 22.00, total: 44.00 },
      { name: "Dona de Chocolate", qty: 1, price: 14.00, total: 14.00 } // Agotado antes
    ],
    total: 58.00
  }
];

// Obtener datos de LocalStorage o inicializar por defecto
let products = JSON.parse(localStorage.getItem("esperanza_products")) || DEFAULT_PRODUCTS;
let sales = JSON.parse(localStorage.getItem("esperanza_sales")) || DEFAULT_SALES;
let currentUser = JSON.parse(localStorage.getItem("esperanza_user")) || null;

// Carrito temporal para la venta en curso
let currentCart = [];

// Guardar en LocalStorage
function saveDatabase() {
  localStorage.setItem("esperanza_products", JSON.stringify(products));
  localStorage.setItem("esperanza_sales", JSON.stringify(sales));
}

// 2. CONTROL DE SESIÓN (LOGIN & LOGOUT)
const USERS = {
  admin: { name: "Sofía González", role: "Administrador", pass: "admin123" },
  cajero: { name: "Juan Pérez", role: "Cajero / Vendedor", pass: "cajero123" }
};

function handleLogin(event) {
  event.preventDefault();
  const userSelect = document.getElementById("username").value;
  const passInput = document.getElementById("password").value;
  const errorBanner = document.getElementById("login-error-banner");

  if (!userSelect) {
    showLoginError("Por favor, selecciona un usuario.");
    return;
  }

  const selectedUser = USERS[userSelect];
  
  if (selectedUser && selectedUser.pass === passInput) {
    // Éxito en inicio de sesión
    currentUser = {
      username: userSelect,
      name: selectedUser.name,
      role: selectedUser.role
    };
    localStorage.setItem("esperanza_user", JSON.stringify(currentUser));
    
    // Ocultar pantalla de login e iniciar dashboard
    document.getElementById("login-screen").style.opacity = "0";
    setTimeout(() => {
      document.getElementById("login-screen").style.display = "none";
      initDashboard();
    }, 300);
  } else {
    showLoginError("Contraseña incorrecta. Inténtalo de nuevo.");
  }
}

function showLoginError(msg) {
  const errorBanner = document.getElementById("login-error-banner");
  document.getElementById("login-error-msg").textContent = msg;
  errorBanner.style.display = "flex";
}

function handleLogout() {
  currentUser = null;
  localStorage.removeItem("esperanza_user");
  
  // Limpiar campos de login
  document.getElementById("password").value = "";
  document.getElementById("username").selectedIndex = 0;
  document.getElementById("login-error-banner").style.display = "none";

  // Mostrar Login y ocultar Dashboard
  document.getElementById("login-screen").style.display = "flex";
  setTimeout(() => {
    document.getElementById("login-screen").style.opacity = "1";
    document.getElementById("app-dashboard").style.display = "none";
  }, 50);
}

// 3. INICIALIZACIÓN DEL DASHBOARD
function initDashboard() {
  if (!currentUser) {
    handleLogout();
    return;
  }

  // Cargar info del usuario
  document.getElementById("user-display-name").textContent = currentUser.name;
  document.getElementById("user-display-role").textContent = currentUser.role;
  document.getElementById("user-avatar").textContent = currentUser.name.charAt(0);

  // Mostrar Dashboard
  document.getElementById("app-dashboard").style.display = "flex";
  
  // Iniciar datos del sistema
  refreshKPIs();
  loadPOSProductsDropdown();
  renderProductsTable();
  renderInventoryTable();
  renderSalesHistoryTable();

  // Reiniciar filtros del historial
  resetSalesFilter();

  // Por defecto ir al menú principal
  switchScreen("menu-principal");
}

// Reloj en tiempo real
function updateClock() {
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
  const formatted = now.toLocaleDateString('es-ES', options);
  const liveClock = document.getElementById("live-clock");
  if (liveClock) {
    liveClock.textContent = formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }
}
setInterval(updateClock, 1000);
updateClock();

// Banners de Éxito o Alertas
function showSuccessAlert(msg) {
  const banner = document.getElementById("action-success-banner");
  document.getElementById("success-banner-msg").textContent = msg;
  banner.style.display = "flex";
  setTimeout(() => {
    banner.style.display = "none";
  }, 4000);
}

function showWarningAlert(msg, elementId = "permission-warning-banner") {
  const banner = document.getElementById(elementId);
  banner.querySelector("span").innerHTML = msg;
  banner.style.display = "flex";
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 4. ROUTING / CAMBIO DE PANTALLAS CON CONTROL DE ROLES
function switchScreen(screenId) {
  // Resetear banners
  document.getElementById("permission-warning-banner").style.display = "none";
  document.getElementById("action-success-banner").style.display = "none";

  // Control de Roles: El cajero no tiene acceso a "Gestionar Productos" ni "Historial de Ventas"
  if (currentUser.username === "cajero") {
    if (screenId === "gestionar-productos") {
      showWarningAlert("<strong>Acceso Denegado:</strong> Tu rol de Cajero no te permite el acceso al catálogo de productos.");
      return;
    }
    if (screenId === "historial-ventas") {
      showWarningAlert("<strong>Acceso Denegado:</strong> Tu rol de Cajero no te permite el acceso a reportes e historial de ventas.");
      return;
    }
  }

  // Ocultar todas las pantallas
  const screens = document.querySelectorAll(".dashboard-section");
  screens.forEach(s => s.classList.remove("active"));

  // Mostrar la pantalla correspondiente
  const targetScreen = document.getElementById(`screen-${screenId}`);
  if (targetScreen) {
    targetScreen.classList.add("active");
  }

  // Cambiar título superior del dashboard
  const pageTitle = document.getElementById("page-title");
  const pageSubtitle = document.getElementById("page-subtitle");
  
  switch(screenId) {
    case "menu-principal":
      pageTitle.textContent = "Menú Principal";
      pageSubtitle.textContent = "Panel de control administrativo de Panadería La Esperanza";
      break;
    case "registrar-venta":
      pageTitle.textContent = "Terminal de Ventas";
      pageSubtitle.textContent = "Registrar nueva transacción de panadería";
      clearSaleCart();
      loadPOSProductsDropdown();
      break;
    case "gestionar-productos":
      pageTitle.textContent = "Catálogo de Productos";
      pageSubtitle.textContent = "Registrar, actualizar y eliminar productos de panadería";
      clearProductForm();
      break;
    case "consultar-inventario":
      pageTitle.textContent = "Control de Inventario";
      pageSubtitle.textContent = "Monitorear stock disponible y estados de alerta de productos";
      document.getElementById("inventory-search-input").value = "";
      renderInventoryTable();
      break;
    case "historial-ventas":
      pageTitle.textContent = "Historial Financiero";
      pageSubtitle.textContent = "Consulta de reportes de auditoría y ventas registradas";
      break;
  }

  // Cambiar resaltado en la barra lateral
  const menuLinks = document.querySelectorAll(".menu-link");
  menuLinks.forEach(link => link.classList.remove("active"));
  
  const activeLink = document.getElementById(`nav-${screenId}`);
  if (activeLink) {
    activeLink.classList.add("active");
  }
}

// 5. CÁLCULO DE KPIs RÁPIDOS (PANTALLA DE INICIO)
function refreshKPIs() {
  // Ventas del Día (simulado sobre las ventas con la fecha de hoy "2026-05-22")
  const todayStr = "2026-05-22"; // Basado en fecha actual del sistema
  const todaySalesSum = sales
    .filter(s => s.date.startsWith(todayStr))
    .reduce((sum, s) => sum + s.total, 0);

  document.getElementById("kpi-daily-sales").textContent = `$${todaySalesSum.toFixed(2)}`;

  // Total de Productos
  document.getElementById("kpi-total-products").textContent = products.length;

  // Alertas de Stock Bajo (stock <= 10)
  const lowStockCount = products.filter(p => p.stock <= 10).length;
  document.getElementById("kpi-low-stock").textContent = lowStockCount;
}

// =========================================================
// MÓDULO 3: REGISTRAR VENTA
// =========================================================

// Cargar catálogo de productos en la lista desplegable de POS
function loadPOSProductsDropdown() {
  const select = document.getElementById("sale-product-select");
  select.innerHTML = '<option value="" disabled selected>Selecciona un producto...</option>';
  
  products.forEach(p => {
    // Si no hay stock, indicarlo
    const stockText = p.stock > 0 ? `($${p.price.toFixed(2)} - Stock: ${p.stock})` : `($${p.price.toFixed(2)} - ¡AGOTADO!)`;
    const option = document.createElement("option");
    option.value = p.id;
    option.disabled = p.stock <= 0;
    option.textContent = `${p.name} ${stockText}`;
    select.appendChild(option);
  });

  document.getElementById("sale-price").value = "$0.00";
  document.getElementById("sale-item-total").value = "$0.00";
  document.getElementById("sale-qty").value = 1;
}

// Al seleccionar producto en POS, actualizar precio
function updateSaleProductPrice() {
  const prodId = document.getElementById("sale-product-select").value;
  const product = products.find(p => p.id === prodId);
  
  if (product) {
    document.getElementById("sale-price").value = `$${product.price.toFixed(2)}`;
    calculateSaleItemTotal();
  }
}

// Calcular total parcial por cantidad ingresada
function calculateSaleItemTotal() {
  const prodId = document.getElementById("sale-product-select").value;
  const product = products.find(p => p.id === prodId);
  const qty = parseInt(document.getElementById("sale-qty").value) || 0;

  if (product && qty > 0) {
    const total = product.price * qty;
    document.getElementById("sale-item-total").value = `$${total.toFixed(2)}`;
  } else {
    document.getElementById("sale-item-total").value = "$0.00";
  }
}

// Agregar producto al listado temporal de compra
function addSaleItem(event) {
  event.preventDefault();
  const prodId = document.getElementById("sale-product-select").value;
  const qty = parseInt(document.getElementById("sale-qty").value) || 0;
  
  if (!prodId) return;

  const product = products.find(p => p.id === prodId);

  if (product) {
    // Validar disponibilidad en stock
    if (qty > product.stock) {
      alert(`⚠️ No hay stock suficiente para ${product.name}. Stock disponible: ${product.stock} unidades.`);
      return;
    }

    // Verificar si ya está en el carrito para sumar la cantidad
    const existingCartItem = currentCart.find(item => item.id === prodId);
    
    if (existingCartItem) {
      const newQty = existingCartItem.qty + qty;
      if (newQty > product.stock) {
        alert(`⚠️ No puedes agregar más. Total acumulado en carrito (${newQty}) excede el stock disponible (${product.stock}).`);
        return;
      }
      existingCartItem.qty = newQty;
      existingCartItem.total = existingCartItem.price * newQty;
    } else {
      currentCart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        qty: qty,
        total: product.price * qty
      });
    }

    // Renderizar carrito
    renderSaleCartTable();
    
    // Resetear formulario de ítem
    document.getElementById("sale-product-select").selectedIndex = 0;
    document.getElementById("sale-price").value = "$0.00";
    document.getElementById("sale-item-total").value = "$0.00";
    document.getElementById("sale-qty").value = 1;
  }
}

// Renderizar tabla del carrito actual
function renderSaleCartTable() {
  const tbody = document.getElementById("sale-items-tbody");
  tbody.innerHTML = "";

  if (currentCart.length === 0) {
    tbody.innerHTML = `<tr>
      <td colspan="5" style="text-align: center; color: var(--color-text-muted); font-style: italic;">Ningún producto agregado todavía.</td>
    </tr>`;
    document.getElementById("sale-total-amount").textContent = "$0.00";
    return;
  }

  let cartTotal = 0;

  currentCart.forEach((item, index) => {
    cartTotal += item.total;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${item.name}</strong></td>
      <td style="text-align: center;">${item.qty}</td>
      <td>$${item.price.toFixed(2)}</td>
      <td>$${item.total.toFixed(2)}</td>
      <td style="text-align: center;">
        <button onclick="removeCartItem(${index})" class="btn btn-danger" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">&times;</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("sale-total-amount").textContent = `$${cartTotal.toFixed(2)}`;
}

// Quitar elemento del carrito
function removeCartItem(index) {
  currentCart.splice(index, 1);
  renderSaleCartTable();
}

// Limpiar carrito completo
function clearSaleCart() {
  currentCart = [];
  renderSaleCartTable();
}

// Guardar la venta y descontar stock
function saveSale() {
  if (currentCart.length === 0) {
    alert("⚠️ Agrega al menos un producto para registrar la venta.");
    return;
  }

  // Registrar venta
  const newSaleId = `V-${sales.length + 1001}`;
  const total = currentCart.reduce((sum, item) => sum + item.total, 0);
  
  const newSale = {
    id: newSaleId,
    date: new Date().toISOString().slice(0, 19), // Fecha actual
    seller: currentUser.role.split(" ")[0], // "Administrador" o "Cajero"
    items: currentCart.map(item => ({
      name: item.name,
      qty: item.qty,
      price: item.price,
      total: item.total
    })),
    total: total
  };

  // Descontar stock de la base de datos
  currentCart.forEach(item => {
    const prod = products.find(p => p.id === item.id);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - item.qty);
    }
  });

  // Guardar en base de datos local
  sales.unshift(newSale); // Agregar de primero en la lista
  saveDatabase();

  // Actualizar componentes visuales
  refreshKPIs();
  renderInventoryTable();
  renderSalesHistoryTable();
  clearSaleCart();
  loadPOSProductsDropdown();

  showSuccessAlert(`Venta registrada exitosamente con Folio: ${newSaleId}`);
}


// =========================================================
// MÓDULO 4: GESTIÓN DE PRODUCTOS (CRUD)
// =========================================================

// Renderizar tabla de gestión de productos
function renderProductsTable() {
  const tbody = document.getElementById("products-management-tbody");
  tbody.innerHTML = "";

  products.forEach(p => {
    const tr = document.createElement("tr");
    tr.onclick = () => loadProductToForm(p);
    tr.innerHTML = `
      <td><code>${p.id}</code></td>
      <td><strong>${p.name}</strong></td>
      <td>$${p.price.toFixed(2)}</td>
      <td>
        <span class="badge ${p.stock <= 10 ? (p.stock === 0 ? 'badge-danger' : 'badge-warning') : 'badge-success'}">
          ${p.stock} pzas
        </span>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Cargar producto en el formulario para editar
function loadProductToForm(product) {
  document.getElementById("prod-id").value = product.id;
  document.getElementById("prod-name").value = product.name;
  document.getElementById("prod-price").value = product.price;
  document.getElementById("prod-stock").value = product.stock;
}

// Limpiar formulario de producto
function clearProductForm() {
  document.getElementById("prod-id").value = "";
  document.getElementById("prod-name").value = "";
  document.getElementById("prod-price").value = "";
  document.getElementById("prod-stock").value = "";
}

// Guardar / Crear producto nuevo
function saveProduct() {
  const idInput = document.getElementById("prod-id").value;
  const name = document.getElementById("prod-name").value.trim();
  const price = parseFloat(document.getElementById("prod-price").value) || 0;
  const stock = parseInt(document.getElementById("prod-stock").value) || 0;

  if (idInput) {
    alert("⚠️ Para editar un producto existente presiona 'Actualizar'. Si deseas crear uno nuevo, limpia el formulario.");
    return;
  }

  if (!name || price <= 0 || stock < 0) {
    alert("⚠️ Rellena todos los campos correctamente.");
    return;
  }

  // Generar ID único secuencial
  const nextId = `P-${products.length + 101}`;
  const newProduct = { id: nextId, name, price, stock };

  products.push(newProduct);
  saveDatabase();

  renderProductsTable();
  refreshKPIs();
  clearProductForm();
  showSuccessAlert(`Producto '${name}' creado exitosamente.`);
}

// Actualizar producto existente
function updateProduct() {
  const id = document.getElementById("prod-id").value;
  const name = document.getElementById("prod-name").value.trim();
  const price = parseFloat(document.getElementById("prod-price").value) || 0;
  const stock = parseInt(document.getElementById("prod-stock").value) || 0;

  if (!id) {
    alert("⚠️ Selecciona un producto de la tabla para actualizar.");
    return;
  }

  if (!name || price <= 0 || stock < 0) {
    alert("⚠️ Rellena todos los campos correctamente.");
    return;
  }

  const product = products.find(p => p.id === id);

  if (product) {
    product.name = name;
    product.price = price;
    product.stock = stock;

    saveDatabase();
    renderProductsTable();
    refreshKPIs();
    clearProductForm();
    showSuccessAlert(`Producto '${name}' actualizado.`);
  }
}

// Eliminar producto
function deleteProduct() {
  const id = document.getElementById("prod-id").value;

  if (!id) {
    alert("⚠️ Selecciona un producto de la tabla para eliminar.");
    return;
  }

  const product = products.find(p => p.id === id);
  if (!product) return;

  const confirmDelete = confirm(`¿Estás seguro que deseas eliminar '${product.name}' de la base de datos?`);
  if (!confirmDelete) return;

  products = products.filter(p => p.id !== id);
  saveDatabase();

  renderProductsTable();
  refreshKPIs();
  clearProductForm();
  showSuccessAlert(`Producto eliminado correctamente.`);
}


// =========================================================
// MÓDULO 5: CONSULTA DE INVENTARIO
// =========================================================

function renderInventoryTable(filterQuery = "") {
  const tbody = document.getElementById("inventory-tbody");
  tbody.innerHTML = "";

  const filtered = products.filter(p => p.name.toLowerCase().includes(filterQuery.toLowerCase()));

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--color-text-muted);">No se encontraron productos coincidentes.</td></tr>`;
    return;
  }

  filtered.forEach(p => {
    let badgeClass = "badge-success";
    let badgeText = "Stock Suficiente";

    if (p.stock === 0) {
      badgeClass = "badge-danger";
      badgeText = "AGOTADO";
    } else if (p.stock <= 10) {
      badgeClass = "badge-warning";
      badgeText = "Bajo Stock";
    }

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><code>${p.id}</code></td>
      <td><strong>${p.name}</strong></td>
      <td style="text-align: center; font-weight: 600;">${p.stock} unidades</td>
      <td style="text-align: center;"><span class="badge ${badgeClass}">${badgeText}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function filterInventory() {
  const query = document.getElementById("inventory-search-input").value;
  renderInventoryTable(query);
}


// =========================================================
// MÓDULO 6: HISTORIAL DE VENTAS
// =========================================================

// Carga del historial completo en la tabla
function renderSalesHistoryTable(filteredSales = null) {
  const tbody = document.getElementById("sales-history-tbody");
  tbody.innerHTML = "";

  const list = filteredSales || sales;

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--color-text-muted);">No hay ventas registradas que cumplan con los filtros.</td></tr>`;
    document.getElementById("history-total-amount").textContent = "$0.00";
    return;
  }

  let totalSold = 0;

  list.forEach(sale => {
    totalSold += sale.total;

    // Formatear items en un string comprensible
    const itemsDetail = sale.items.map(item => `${item.qty}x ${item.name}`).join(", ");
    
    // Formatear fecha y hora
    const dateFormatted = new Date(sale.date).toLocaleString('es-ES', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    });

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><code>${sale.id}</code></td>
      <td>${dateFormatted}</td>
      <td>${sale.seller}</td>
      <td style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${itemsDetail}">${itemsDetail}</td>
      <td style="text-align: right; font-weight: 700; color: var(--color-secondary);">$${sale.total.toFixed(2)}</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("history-total-amount").textContent = `$${totalSold.toFixed(2)}`;
}

// Aplicar filtros de fecha
function applySalesFilter() {
  const dateFrom = document.getElementById("filter-date-from").value;
  const dateTo = document.getElementById("filter-date-to").value;

  if (!dateFrom && !dateTo) {
    alert("⚠️ Selecciona al menos una fecha límite.");
    return;
  }

  const filtered = sales.filter(sale => {
    const saleDateOnly = sale.date.slice(0, 10); // YYYY-MM-DD
    
    if (dateFrom && dateTo) {
      return saleDateOnly >= dateFrom && saleDateOnly <= dateTo;
    } else if (dateFrom) {
      return saleDateOnly >= dateFrom;
    } else if (dateTo) {
      return saleDateOnly <= dateTo;
    }
    return true;
  });

  renderSalesHistoryTable(filtered);
}

// Reiniciar filtros de historial
function resetSalesFilter() {
  document.getElementById("filter-date-from").value = "";
  document.getElementById("filter-date-to").value = "";
  renderSalesHistoryTable();
}

// --- AL CARGAR LA PÁGINA ---
window.onload = () => {
  // Verificar si hay sesión activa en localstorage
  if (currentUser) {
    initDashboard();
  } else {
    // Forzar pantalla de login
    document.getElementById("login-screen").style.display = "flex";
    document.getElementById("login-screen").style.opacity = "1";
    document.getElementById("app-dashboard").style.display = "none";
  }
};
