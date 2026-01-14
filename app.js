// استيراد الوظائف
import {
  loadData,
  initAutoSave,
  getProducts,
  getProductById,
  searchProducts,
  filterByCategory,
  filterByPrice,
  isInWishlist,
  getWishlistProducts,
  addToWishlist,
  removeFromWishlist,
  addToCart,
  removeFromCart,
  updateCartQuantity,
  calculateCartTotal,
  createOrder,
  loginUser,
  registerUser,
  loginAdmin,
  addProductReview
} from './data.js';

import {
  showToast,
  createProductCard,
  createProductDetailView,
  createCartItem,
  createCartSummary,
  createWishlistCard,
  createLoginForm,
  showModal,
  showConfirmDialog,
  getStarRating
} from './components.js';

// متغيرات عامة
let appState = {
  data: null,
  currentUser: null,
  currentPage: 'home',
  isDarkMode: localStorage.getItem('theme') === 'dark',
  searchQuery: '',
  selectedCategory: 'كل الأقسام',
  minPrice: 0,
  maxPrice: 10000
};

// تهيئة التطبيق
export function initApp() {
  try {
    console.log('⏳ تحميل البيانات...');
    appState.data = loadData();
    
    if (!appState.data) {
      throw new Error('فشل تحميل البيانات');
    }
    
    console.log('✅ تم تحميل البيانات:', appState.data);
    
    initAutoSave(appState.data);
    
    // تطبيق الثيم
    if (appState.isDarkMode) {
      document.documentElement.classList.add('dark-mode');
    }
    
    // جعل الدوال متاحة عالمياً
    window.navigateTo = navigateTo;
    window.appState = appState;
    
    // ربط الأحداث
    setupListeners();
    
    // عرض الصفحة الرئيسية
    navigateTo('home');
    
    console.log('✅ تم تهيئة التطبيق بنجاح');
  } catch (error) {
    console.error('❌ خطأ في التهيئة:', error);
    document.getElementById('main-content').innerHTML = '<p style="color: red; padding: 20px; text-align: center;">خطأ: ' + error.message + '</p>';
  }
}

// ربط الأحداث
function setupListeners() {
  console.log('🔗 ربط الأحداث...');
  
  // روابط الملاح
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.getAttribute('data-page');
      navigateTo(page);
    });
  });
  
  // تبديل الثيم
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      appState.isDarkMode = !appState.isDarkMode;
      localStorage.setItem('theme', appState.isDarkMode ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark-mode');
      themeBtn.textContent = appState.isDarkMode ? '☀️' : '🌙';
    });
  }
  
  // زر الدخول
  const loginBtn = document.getElementById('login-btn');
  if (loginBtn) {
    loginBtn.addEventListener('click', openLoginModal);
  }
  
  // زر الخروج
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      appState.currentUser = null;
      updateUserUI();
      showToast('تم تسجيل الخروج');
      navigateTo('home');
    });
  }
  
  // البحث
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      appState.searchQuery = e.target.value;
      if (appState.currentPage === 'products') {
        renderProductsPage();
      }
    });
  }
  
  console.log('✅ تم ربط جميع الأحداث');
}

// نظام التوجيه
function navigateTo(page) {
  console.log('📄 الانتقال إلى:', page);
  appState.currentPage = page;
  
  const mainContent = document.getElementById('main-content');
  if (!mainContent) return;
  
  mainContent.innerHTML = '';
  
  switch (page) {
    case 'home':
      renderHomePage();
      break;
    case 'products':
      renderProductsPage();
      break;
    case 'wishlist':
      renderWishlistPage();
      break;
    case 'cart':
      renderCartPage();
      break;
    case 'admin':
      if (!appState.currentUser?.isAdmin) {
        openLoginModal();
      } else {
        mainContent.innerHTML = '<div style="padding: 40px; text-align: center;">⏳ جاري تحميل لوحة الأدمن...</div>';
        renderAdminPanel();
      }
      break;
    case 'blog':
      showToast('المدونة قريباً!');
      navigateTo('home');
      break;
    case 'contact':
      showToast('تواصل معنا قريباً!');
      navigateTo('home');
      break;
    default:
      renderHomePage();
  }
}

// عرض الصفحة الرئيسية
function renderHomePage() {
  const mainContent = document.getElementById('main-content');
  
  const bannerHTML = `
    <div class="banner" style="background-color: ${appState.data.banner.bgColor}">
      <div class="banner-content">
        <h1>${appState.data.banner.title}</h1>
        <p>${appState.data.banner.description}</p>
        <button class="btn btn-light" onclick="window.navigateTo('products')">تسوق الآن</button>
      </div>
    </div>
  `;
  
  const latestProducts = appState.data.products.slice(0, 6);
  const productsHTML = latestProducts.map(product => {
    const card = createProductCard(
      product,
      isInWishlist(product.id, appState.data),
      (id) => renderProductDetail(id),
      (id, btn) => toggleWishlist(id, btn)
    );
    return card.outerHTML;
  }).join('');
  
  const homeHTML = `
    ${bannerHTML}
    <section class="home-section">
      <h2>أحدث المنتجات</h2>
      <div class="products-grid">
        ${productsHTML}
      </div>
    </section>
  `;
  
  mainContent.innerHTML = homeHTML;
  attachProductCardListeners();
}

// عرض المنتجات
function renderProductsPage() {
  const mainContent = document.getElementById('main-content');
  
  const filtersHTML = `
    <div class="filters-section">
      <div class="filter-group">
        <label>الفئة:</label>
        <select id="category-filter">
          ${appState.data.categories.map(cat => `
            <option value="${cat.name}" ${appState.selectedCategory === cat.name ? 'selected' : ''}>
              ${cat.name}
            </option>
          `).join('')}
        </select>
      </div>
      <div class="filter-group">
        <label>السعر من:</label>
        <input type="number" id="min-price" value="${appState.minPrice}" min="0">
      </div>
      <div class="filter-group">
        <label>السعر إلى:</label>
        <input type="number" id="max-price" value="${appState.maxPrice}" min="0">
      </div>
      <button class="btn btn-primary" id="apply-filters">تطبيق الفلاتر</button>
    </div>
  `;
  
  let filteredProducts = appState.data.products;
  
  if (appState.searchQuery) {
    filteredProducts = searchProducts(appState.searchQuery, appState.data);
  } else {
    filteredProducts = filterByCategory(appState.selectedCategory, appState.data);
  }
  
  filteredProducts = filterByPrice(filteredProducts, appState.minPrice, appState.maxPrice);
  
  const productsHTML = filteredProducts.length > 0
    ? filteredProducts.map(product => {
        const card = createProductCard(
          product,
          isInWishlist(product.id, appState.data),
          (id) => renderProductDetail(id),
          (id, btn) => toggleWishlist(id, btn)
        );
        return card.outerHTML;
      }).join('')
    : '<p style="text-align: center; grid-column: 1/-1;">لا توجد منتجات</p>';
  
  const productsPageHTML = `
    ${filtersHTML}
    <div class="products-grid">
      ${productsHTML}
    </div>
  `;
  
  mainContent.innerHTML = productsPageHTML;
  
  // ربط أحداث الفلاتر
  const categoryFilter = document.getElementById('category-filter');
  if (categoryFilter) {
    categoryFilter.addEventListener('change', (e) => {
      appState.selectedCategory = e.target.value;
      renderProductsPage();
    });
  }
  
  const applyFiltersBtn = document.getElementById('apply-filters');
  if (applyFiltersBtn) {
    applyFiltersBtn.addEventListener('click', () => {
      appState.minPrice = parseInt(document.getElementById('min-price').value) || 0;
      appState.maxPrice = parseInt(document.getElementById('max-price').value) || 10000;
      renderProductsPage();
    });
  }
  
  attachProductCardListeners();
}

// عرض تفاصيل المنتج
function renderProductDetail(productId) {
  const mainContent = document.getElementById('main-content');
  const product = getProductById(productId, appState.data);
  
  if (!product) {
    showToast('المنتج غير موجود', 'error');
    return;
  }
  
  const detailView = createProductDetailView(product, isInWishlist(productId, appState.data));
  mainContent.innerHTML = '';
  mainContent.appendChild(detailView);
  
  // معالجات الأزرار
  const addToCartBtn = mainContent.querySelector('.add-to-cart-btn');
  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', () => {
      const color = mainContent.querySelector('#color-select').value;
      const size = mainContent.querySelector('#size-select').value;
      const quantity = parseInt(mainContent.querySelector('#quantity-input').value) || 1;
      
      addToCart(product.id, quantity, color, size, appState.data);
      showToast('تم إضافة للسلة');
    });
  }
  
  const wishlistBtn = mainContent.querySelector('.wishlist-detail-btn');
  if (wishlistBtn) {
    wishlistBtn.addEventListener('click', () => {
      toggleWishlist(product.id, wishlistBtn);
    });
  }
  
  const reviewForm = mainContent.querySelector('#review-form');
  if (reviewForm) {
    reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = mainContent.querySelector('#review-name').value;
      const text = mainContent.querySelector('#review-text').value;
      const rating = parseInt(mainContent.querySelector('input[name="rating"]:checked').value);
      
      addProductReview(product.id, { name, text, rating }, appState.data);
      showToast('تم إضافة التقييم');
      renderProductDetail(product.id);
    });
  }
  
  window.scrollTo(0, 0);
}

// عرض المفضلة
function renderWishlistPage() {
  const mainContent = document.getElementById('main-content');
  
  const wishlistProducts = getWishlistProducts(appState.data);
  
  const wishlistHTML = wishlistProducts.length > 0
    ? wishlistProducts.map(product => {
        const card = createWishlistCard(
          product,
          (id) => {
            removeFromWishlist(id, appState.data);
            renderWishlistPage();
            showToast('تم إزالة من المفضلة');
          },
          (id) => renderProductDetail(id)
        );
        return card.outerHTML;
      }).join('')
    : '<p style="text-align: center; padding: 40px;">📭 قائمة المفضلة فارغة</p>';
  
  mainContent.innerHTML = `
    <div class="wishlist-page">
      <h1>المفضلة</h1>
      <div class="wishlist-container">
        ${wishlistHTML}
      </div>
    </div>
  `;
  
  // ربط معالجات الأحداث
  const removeButtons = mainContent.querySelectorAll('.wishlist-remove-btn');
  const viewButtons = mainContent.querySelectorAll('.wishlist-view-btn');
  
  removeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const productId = parseInt(btn.getAttribute('data-id'));
      removeFromWishlist(productId, appState.data);
      renderWishlistPage();
      showToast('تم إزالة من المفضلة');
    });
  });
  
  viewButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const productId = parseInt(btn.getAttribute('data-id'));
      renderProductDetail(productId);
      window.scrollTo(0, 0);
    });
  });
}

// عرض السلة
function renderCartPage() {
  const mainContent = document.getElementById('main-content');
  
  if (appState.data.cart.length === 0) {
    mainContent.innerHTML = `
      <div class="empty-cart">
        <p>🛒 السلة فارغة</p>
        <button class="btn btn-primary" onclick="window.navigateTo('products')">تسوق الآن</button>
      </div>
    `;
    return;
  }
  
  const cartItemsHTML = appState.data.cart.map(item => {
    const cartItem = createCartItem(
      item,
      (item, qty) => {
        updateCartQuantity(item.productId, item.color, item.size, qty, appState.data);
        renderCartPage();
      },
      (item) => {
        showConfirmDialog(
          'حذف المنتج',
          'هل تريد حذف هذا المنتج؟',
          () => {
            removeFromCart(item.productId, item.color, item.size, appState.data);
            renderCartPage();
            showToast('تم حذف المنتج');
          }
        );
      }
    );
    return cartItem.outerHTML;
  }).join('');
  
  const totals = calculateCartTotal(appState.data);
  const summaryElement = createCartSummary(totals);
  
  const cartPageHTML = `
    <div class="cart-page">
      <h1>السلة</h1>
      <div class="cart-items">
        ${cartItemsHTML}
      </div>
      <div class="checkout-section">
        <h2>ملخص الطلب</h2>
        ${summaryElement.outerHTML}
        <button class="btn btn-primary btn-lg" id="checkout-btn">إكمال الشراء</button>
      </div>
    </div>
  `;
  
  mainContent.innerHTML = cartPageHTML;
  
  const checkoutBtn = mainContent.querySelector('#checkout-btn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (!appState.currentUser) {
        showToast('يجب تسجيل الدخول أولاً', 'error');
        openLoginModal();
        return;
      }
      
      const result = createOrder(appState.currentUser.email, appState.data);
      if (result.success) {
        showToast('تم إنشاء الطلب بنجاح');
        navigateTo('home');
      } else {
        showToast(result.message, 'error');
      }
    });
  }
}

// دالات مساعدة
function attachProductCardListeners() {
  const cards = document.querySelectorAll('.product-card');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      const quickViewBtn = card.querySelector('.quick-view');
      if (quickViewBtn) {
        const id = quickViewBtn.getAttribute('data-id');
        renderProductDetail(id);
        window.scrollTo(0, 0);
      }
    });
  });
}

function toggleWishlist(productId, buttonElement) {
  if (isInWishlist(productId, appState.data)) {
    removeFromWishlist(productId, appState.data);
    buttonElement.classList.remove('active');
    buttonElement.textContent = '🤍';
    showToast('تم إزالة من المفضلة');
  } else {
    addToWishlist(productId, appState.data);
    buttonElement.classList.add('active');
    buttonElement.textContent = '❤️';
    showToast('تم إضافة للمفضلة');
  }
}

function openLoginModal() {
  const loginForm = createLoginForm();
  const modal = showModal('دخول وتسجيل', loginForm.outerHTML, () => {});
  
  // ربط أحداث التبويبات
  const tabButtons = modal.querySelectorAll('.login-tab-btn');
  const tabContents = modal.querySelectorAll('.login-tab-content');
  
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      
      btn.classList.add('active');
      const tabName = btn.getAttribute('data-tab');
      const content = modal.querySelector(`.login-tab-content[data-tab="${tabName}"]`);
      if (content) content.classList.add('active');
    });
  });
  
  // ربط نماذج الدخول والتسجيل
  const userLoginForm = modal.querySelector('#user-login-form');
  if (userLoginForm) {
    userLoginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = modal.querySelector('#user-email').value;
      const password = modal.querySelector('#user-password').value;
      
      const result = loginUser(email, password, appState.data);
      if (result.success) {
        appState.currentUser = result.user;
        updateUserUI();
        modal.remove();
        showToast('تم الدخول بنجاح');
      } else {
        showToast(result.message, 'error');
      }
    });
  }
  
  const userRegisterForm = modal.querySelector('#user-register-form');
  if (userRegisterForm) {
    userRegisterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = modal.querySelector('#register-name').value;
      const email = modal.querySelector('#register-email').value;
      const password = modal.querySelector('#register-password').value;
      
      if (password.length < 6) {
        showToast('كلمة المرور يجب أن تكون 6 أحرف على الأقل', 'error');
        return;
      }
      
      const result = registerUser(email, password, name, appState.data);
      if (result.success) {
        appState.currentUser = result.user;
        updateUserUI();
        modal.remove();
        showToast('تم إنشاء الحساب بنجاح');
      } else {
        showToast(result.message, 'error');
      }
    });
  }
  
  const adminLoginForm = modal.querySelector('#admin-login-form');
  if (adminLoginForm) {
    adminLoginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = modal.querySelector('#admin-email').value;
      const password = modal.querySelector('#admin-password').value;
      const code = modal.querySelector('#admin-code').value;
      
      const result = loginAdmin(email, password, code, appState.data);
      if (result.success) {
        appState.currentUser = { email, isAdmin: true };
        updateUserUI();
        modal.remove();
        showToast('تم دخول الأدمن');
        navigateTo('admin');
      } else {
        showToast(result.message, 'error');
      }
    });
  }
  
  // روابط التبديل
  const switchToRegister = modal.querySelector('#switch-to-register');
  if (switchToRegister) {
    switchToRegister.addEventListener('click', (e) => {
      e.preventDefault();
      const loginForm = modal.querySelector('#user-login-form');
      const registerForm = modal.querySelector('#user-register-form');
      if (loginForm) loginForm.style.display = 'none';
      if (registerForm) registerForm.style.display = 'block';
    });
  }
  
  const switchToLogin = modal.querySelector('#switch-to-login');
  if (switchToLogin) {
    switchToLogin.addEventListener('click', (e) => {
      e.preventDefault();
      const loginForm = modal.querySelector('#user-login-form');
      const registerForm = modal.querySelector('#user-register-form');
      if (loginForm) loginForm.style.display = 'block';
      if (registerForm) registerForm.style.display = 'none';
    });
  }
}

function updateUserUI() {
  const loginBtn = document.getElementById('login-btn');
  const logoutBtn = document.getElementById('logout-btn');
  const userInfo = document.getElementById('user-info');
  
  if (appState.currentUser) {
    if (loginBtn) loginBtn.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'inline-block';
    if (userInfo) {
      userInfo.textContent = appState.currentUser.isAdmin
        ? `الأدمن: ${appState.currentUser.email}`
        : `مرحباً: ${appState.currentUser.name}`;
    }
  } else {
    if (loginBtn) loginBtn.style.display = 'inline-block';
    if (logoutBtn) logoutBtn.style.display = 'none';
    if (userInfo) userInfo.textContent = '';
  }
}

async function renderAdminPanel() {
  try {
    const adminModule = await import('./admin.js');
    adminModule.renderAdminPanel(appState);
  } catch (error) {
    console.error('خطأ في تحميل لوحة الأدمن:', error);
    showToast('خطأ في تحميل لوحة الأدمن: ' + error.message, 'error');
    document.getElementById('main-content').innerHTML = '<p style="color: red; padding: 20px;">خطأ: ' + error.message + '</p>';
  }
}
