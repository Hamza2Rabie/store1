// ============================================================
// لوحة تحكم الأدمن
// ============================================================

import {
  saveData,
  getProducts,
  getProductById,
  addProduct,
  updateProduct,
  deleteProduct,
  getAllOrders,
  updateBanner
} from './data.js';

import {
  showToast,
  showConfirmDialog,
  showModal,
  createAdminProductRow,
  createProductForm,
  createOrderRow,
  createStatCard
} from './components.js';

// ============================================================
// رندر لوحة التحكم
// ============================================================

export function renderAdminPanel(appState) {
  const mainContent = document.getElementById('main-content');

  const adminHTML = `
    <div class="admin-panel">
      <div class="admin-header">
        <h1>🔐 لوحة تحكم الأدمن</h1>
        <div class="admin-nav">
          <button class="admin-nav-btn active" data-tab="dashboard">لوحة المعلومات</button>
          <button class="admin-nav-btn" data-tab="banner">البانر</button>
          <button class="admin-nav-btn" data-tab="products">المنتجات</button>
          <button class="admin-nav-btn" data-tab="orders">الطلبات</button>
        </div>
      </div>

      <!-- لوحة المعلومات -->
      <div class="admin-tab-content active" data-tab="dashboard" id="dashboard-tab">
        <div class="stats-grid" id="stats-container"></div>
      </div>

      <!-- البانر -->
      <div class="admin-tab-content" data-tab="banner" id="banner-tab">
        <h2>تعديل البانر</h2>
        <form id="banner-form" class="admin-form">
          <div class="form-group">
            <label>عنوان البانر:</label>
            <input type="text" name="banner-title" value="${appState.data.banner.title}" required>
          </div>
          <div class="form-group">
            <label>وصف البانر:</label>
            <textarea name="banner-description" required>${appState.data.banner.description}</textarea>
          </div>
          <button type="submit" class="btn btn-primary">حفظ البانر</button>
        </form>
      </div>

      <!-- المنتجات -->
      <div class="admin-tab-content" data-tab="products" id="products-tab">
        <div class="products-toolbar">
          <h2>إدارة المنتجات</h2>
          <button class="btn btn-primary" id="add-product-btn">➕ منتج جديد</button>
        </div>
        <div class="products-table-container">
          <table class="admin-table" id="products-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>الاسم</th>
                <th>السعر</th>
                <th>الفئة</th>
                <th>التقييمات</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody id="products-tbody">
            </tbody>
          </table>
        </div>
      </div>

      <!-- الطلبات -->
      <div class="admin-tab-content" data-tab="orders" id="orders-tab">
        <h2>الطلبات</h2>
        <div class="orders-table-container">
          <table class="admin-table" id="orders-table">
            <thead>
              <tr>
                <th>رقم الطلب</th>
                <th>التاريخ</th>
                <th>البريد الإلكتروني</th>
                <th>عدد المنتجات</th>
                <th>المبلغ</th>
              </tr>
            </thead>
            <tbody id="orders-tbody">
            </tbody>
          </table>
          <div id="empty-orders-msg" style="display: none; text-align: center; padding: 40px;">
            <p>لا توجد طلبات</p>
          </div>
        </div>
      </div>
    </div>
  `;

  mainContent.innerHTML = adminHTML;
  setupAdminListeners(appState);
  renderAdminDashboard(appState);
  renderProductsTable(appState);
  renderOrdersTable(appState);
}

// ============================================================
// رندر أجزاء لوحة التحكم
// ============================================================

function renderAdminDashboard(appState) {
  const statsContainer = document.getElementById('stats-container');
  if (!statsContainer) return;

  const stats = [
    { label: 'عدد المنتجات', value: appState.data.products.length, icon: '📦' },
    { label: 'عدد المستخدمين', value: appState.data.users.length, icon: '👥' },
    { label: 'عدد الطلبات', value: appState.data.orders.length, icon: '📋' },
    { label: 'المفضلة الكلية', value: appState.data.wishlist.length, icon: '❤️' }
  ];

  statsContainer.innerHTML = stats.map(stat => {
    const card = createStatCard(stat.label, stat.value, stat.icon);
    return card.outerHTML;
  }).join('');
}

function renderProductsTable(appState) {
  const tbody = document.getElementById('products-tbody');
  if (!tbody) return;

  const products = getProducts(appState.data);
  tbody.innerHTML = products.map(product => {
    const row = createAdminProductRow(
      product,
      (id) => handleEditProduct(id, appState),
      (id) => handleDeleteProduct(id, appState)
    );
    return row.outerHTML;
  }).join('');
}

function renderOrdersTable(appState) {
  const tbody = document.getElementById('orders-tbody');
  const emptyMsg = document.getElementById('empty-orders-msg');
  
  if (!tbody) return;

  const orders = getAllOrders(appState.data);

  if (orders.length === 0) {
    tbody.innerHTML = '';
    if (emptyMsg) emptyMsg.style.display = 'block';
  } else {
    tbody.innerHTML = orders.map(order => {
      const row = createOrderRow(order);
      return row.outerHTML;
    }).join('');
    if (emptyMsg) emptyMsg.style.display = 'none';
  }
}

// ============================================================
// معالجات الأحداث
// ============================================================

function setupAdminListeners(appState) {
  // تبديل التبويبات
  const tabButtons = document.querySelectorAll('.admin-nav-btn');
  const tabContents = document.querySelectorAll('.admin-tab-content');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.getAttribute('data-tab');
      
      tabButtons.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const content = document.querySelector(`.admin-tab-content[data-tab="${tabName}"]`);
      if (content) content.classList.add('active');
    });
  });

  // نموذج البانر
  const bannerForm = document.getElementById('banner-form');
  if (bannerForm) {
    bannerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = bannerForm.querySelector('input[name="banner-title"]').value;
      const description = bannerForm.querySelector('textarea[name="banner-description"]').value;

      updateBanner(title, description, appState.data);
      showToast('تم تحديث البانر');
    });
  }

  // إضافة منتج جديد
  const addProductBtn = document.getElementById('add-product-btn');
  if (addProductBtn) {
    addProductBtn.addEventListener('click', () => handleAddProduct(appState));
  }
}

function handleAddProduct(appState) {
  const categories = appState.data.categories
    .filter(c => c.name !== 'كل الأقسام')
    .map(c => c.name);

  const formHTML = createProductForm(null, categories);

  showModal('إضافة منتج جديد', formHTML, () => {});

  const form = document.getElementById('product-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const formData = new FormData(form);
      const newProduct = {
        name: formData.get('name'),
        price: parseFloat(formData.get('price')),
        category: formData.get('category'),
        image: formData.get('image'),
        description: formData.get('description'),
        colors: formData.get('colors').split(',').map(c => c.trim()),
        sizes: formData.get('sizes').split(',').map(s => s.trim())
      };

      addProduct(newProduct, appState.data);
      showToast('تم إضافة المنتج');
      renderProductsTable(appState);
      
      // إغلاق الـ modal
      const overlay = document.querySelector('.modal-overlay');
      if (overlay) overlay.remove();
    });
  }
}

function handleEditProduct(productId, appState) {
  const product = appState.data.products.find(p => p.id === parseInt(productId));
  if (!product) return;

  const categories = appState.data.categories
    .filter(c => c.name !== 'كل الأقسام')
    .map(c => c.name);

  const formHTML = createProductForm(product, categories);

  showModal(`تعديل: ${product.name}`, formHTML, () => {});

  const form = document.getElementById('product-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const formData = new FormData(form);
      const updates = {
        name: formData.get('name'),
        price: parseFloat(formData.get('price')),
        category: formData.get('category'),
        image: formData.get('image'),
        description: formData.get('description'),
        colors: formData.get('colors').split(',').map(c => c.trim()),
        sizes: formData.get('sizes').split(',').map(s => s.trim())
      };

      updateProduct(productId, updates, appState.data);
      showToast('تم تحديث المنتج');
      renderProductsTable(appState);
      
      const overlay = document.querySelector('.modal-overlay');
      if (overlay) overlay.remove();
    });
  }
}

function handleDeleteProduct(productId, appState) {
  const product = appState.data.products.find(p => p.id === parseInt(productId));
  if (!product) return;

  showConfirmDialog(
    'حذف المنتج',
    `هل تريد حذف "${product.name}" بشكل نهائي؟`,
    () => {
      deleteProduct(productId, appState.data);
      showToast('تم حذف المنتج');
      renderProductsTable(appState);
    }
  );
}
