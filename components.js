// ============================================================
// مكونات الواجهة - جميع العناصر القابلة لإعادة الاستخدام
// ============================================================

/**
 * عرض رسالة Toast
 */
export function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  // تأثير الظهور
  setTimeout(() => toast.classList.add('show'), 10);

  // إزالة بعد 3 ثواني
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/**
 * عرض رسالة تأكيد
 */
export function showConfirmDialog(title, message, onConfirm, onCancel) {
  const dialog = document.createElement('div');
  dialog.className = 'confirm-dialog-overlay';
  
  dialog.innerHTML = `
    <div class="confirm-dialog">
      <h3>${title}</h3>
      <p>${message}</p>
      <div class="confirm-dialog-buttons">
        <button class="btn btn-secondary confirm-cancel">إلغاء</button>
        <button class="btn btn-danger confirm-confirm">تأكيد</button>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);

  const cancelBtn = dialog.querySelector('.confirm-cancel');
  const confirmBtn = dialog.querySelector('.confirm-confirm');

  cancelBtn.addEventListener('click', () => {
    dialog.remove();
    if (onCancel) onCancel();
  });

  confirmBtn.addEventListener('click', () => {
    dialog.remove();
    if (onConfirm) onConfirm();
  });

  // إغلاق عند النقر خارج الـ dialog
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      dialog.remove();
      if (onCancel) onCancel();
    }
  });
}

/**
 * عرض modal عام
 */
export function showModal(title, content, onClose) {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2>${title}</h2>
        <button class="modal-close">&times;</button>
      </div>
      <div class="modal-body">
        ${content}
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const closeBtn = modal.querySelector('.modal-close');
  closeBtn.addEventListener('click', () => {
    modal.remove();
    if (onClose) onClose();
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.remove();
      if (onClose) onClose();
    }
  });

  return modal;
}

/**
 * عرض بطاقة منتج
 */
export function createProductCard(product, isInWishlist, onQuickView, onAddWishlist) {
  const card = document.createElement('div');
  card.className = 'product-card';
  
  const wishlistClass = isInWishlist ? 'active' : '';
  const wishlistIcon = isInWishlist ? '❤️' : '🤍';
  
  card.innerHTML = `
    <div class="product-image">
      <img src="${product.image}" alt="${product.name}" loading="lazy">
      <div class="product-badge">${product.category}</div>
    </div>
    <div class="product-info">
      <h3>${product.name}</h3>
      <div class="product-rating">
        <span class="stars">${getStarRating(product.rating)}</span>
        <span class="rating-value">${product.rating}</span>
      </div>
      <p class="product-price">${product.price} ر.س</p>
      <div class="product-actions">
        <button class="btn btn-sm btn-outline quick-view" data-id="${product.id}">
          عرض سريع
        </button>
        <button class="btn btn-sm btn-outline wishlist-btn ${wishlistClass}" data-id="${product.id}">
          ${wishlistIcon}
        </button>
      </div>
    </div>
  `;

  const quickViewBtn = card.querySelector('.quick-view');
  const wishlistBtn = card.querySelector('.wishlist-btn');

  quickViewBtn.addEventListener('click', () => onQuickView(product.id));
  wishlistBtn.addEventListener('click', () => onAddWishlist(product.id, wishlistBtn));

  return card;
}

/**
 * إنشاء نجوم التقييم
 */
export function getStarRating(rating) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  let stars = '⭐'.repeat(fullStars);
  if (hasHalfStar) stars += '⭐';
  return stars;
}

/**
 * عرض صفحة تفاصيل المنتج
 */
export function createProductDetailView(product, isInWishlist) {
  const container = document.createElement('div');
  container.className = 'product-detail-container';
  
  const reviewsHTML = product.reviews.length > 0
    ? product.reviews.map(review => `
        <div class="review-item">
          <div class="review-header">
            <strong>${review.name}</strong>
            <span class="review-date">${review.date}</span>
          </div>
          <div class="review-rating">${getStarRating(review.rating)}</div>
          <p>${review.text}</p>
        </div>
      `).join('')
    : '<p style="text-align: center; color: var(--text-secondary);">لا توجد تقييمات بعد</p>';

  const wishlistClass = isInWishlist ? 'active' : '';
  const wishlistIcon = isInWishlist ? '❤️' : '🤍';

  container.innerHTML = `
    <div class="product-detail">
      <div class="product-detail-image">
        <img src="${product.image}" alt="${product.name}">
      </div>
      <div class="product-detail-info">
        <h1>${product.name}</h1>
        <div class="product-detail-rating">
          <span class="stars">${getStarRating(product.rating)}</span>
          <span>${product.rating} (${product.reviews.length} تقييم)</span>
        </div>
        <div class="product-detail-price">${product.price} ر.س</div>
        <p class="product-detail-category">الفئة: ${product.category}</p>
        
        <div class="product-options">
          <div class="form-group">
            <label>اللون:</label>
            <select id="color-select">
              ${product.colors.map(color => `<option>${color}</option>`).join('')}
            </select>
          </div>
          
          <div class="form-group">
            <label>المقاس:</label>
            <select id="size-select">
              ${product.sizes.map(size => `<option>${size}</option>`).join('')}
            </select>
          </div>
          
          <div class="form-group">
            <label>الكمية:</label>
            <input type="number" id="quantity-input" min="1" max="10" value="1">
          </div>
        </div>
        
        <div class="product-description">
          <h3>الوصف</h3>
          <p>${product.description}</p>
        </div>
        
        <div class="product-detail-actions">
          <button class="btn btn-primary add-to-cart-btn" data-id="${product.id}">
            🛒 إضافة للسلة
          </button>
          <button class="btn btn-outline wishlist-detail-btn ${wishlistClass}" data-id="${product.id}">
            ${wishlistIcon} المفضلة
          </button>
        </div>
      </div>
    </div>

    <div class="product-reviews">
      <h2>التقييمات والتعليقات</h2>
      
      <div class="add-review">
        <h3>أضف تقييمك</h3>
        <form id="review-form">
          <div class="form-group">
            <input type="text" id="review-name" placeholder="اسمك" required>
          </div>
          <div class="form-group">
            <textarea id="review-text" placeholder="رأيك في المنتج..." required></textarea>
          </div>
          <div class="form-group">
            <label>التقييم:</label>
            <div class="rating-input">
              ${[1, 2, 3, 4, 5].map(i => `
                <input type="radio" id="rating-${i}" name="rating" value="${i}">
                <label for="rating-${i}">⭐</label>
              `).join('')}
            </div>
          </div>
          <button type="submit" class="btn btn-primary">إرسال التقييم</button>
        </form>
      </div>
      
      <div class="reviews-list">
        ${reviewsHTML}
      </div>
    </div>
  `;

  return container;
}

/**
 * عرض عنصر السلة
 */
export function createCartItem(item, onQuantityChange, onRemove) {
  const element = document.createElement('div');
  element.className = 'cart-item';
  
  element.innerHTML = `
    <img src="${item.image}" alt="${item.name}" class="cart-item-image">
    <div class="cart-item-info">
      <h4>${item.name}</h4>
      <p>${item.color} - ${item.size}</p>
      <p class="cart-item-price">${item.price} ر.س</p>
    </div>
    <div class="cart-item-controls">
      <button class="btn btn-sm quantity-decrease">−</button>
      <input type="number" class="quantity-input" value="${item.quantity}" min="1" max="10">
      <button class="btn btn-sm quantity-increase">+</button>
    </div>
    <div class="cart-item-total">
      <p class="total-price">${item.price * item.quantity} ر.س</p>
      <button class="btn btn-sm btn-danger remove-btn">🗑️</button>
    </div>
  `;

  const decreaseBtn = element.querySelector('.quantity-decrease');
  const increaseBtn = element.querySelector('.quantity-increase');
  const quantityInput = element.querySelector('.quantity-input');
  const removeBtn = element.querySelector('.remove-btn');

  decreaseBtn.addEventListener('click', () => {
    const newQty = Math.max(1, item.quantity - 1);
    onQuantityChange(item, newQty);
  });

  increaseBtn.addEventListener('click', () => {
    const newQty = item.quantity + 1;
    onQuantityChange(item, newQty);
  });

  quantityInput.addEventListener('change', () => {
    const newQty = Math.max(1, parseInt(quantityInput.value) || 1);
    onQuantityChange(item, newQty);
  });

  removeBtn.addEventListener('click', () => onRemove(item));

  return element;
}

/**
 * عرض ملخص السلة
 */
export function createCartSummary(totals) {
  const summary = document.createElement('div');
  summary.className = 'cart-summary';
  
  summary.innerHTML = `
    <div class="summary-item">
      <span>المجموع الجزئي:</span>
      <strong>${totals.subtotal.toFixed(2)} ر.س</strong>
    </div>
    ${totals.discount > 0 ? `
      <div class="summary-item discount">
        <span>الخصم:</span>
        <strong style="color: var(--success-color);">-${totals.discount.toFixed(2)} ر.س</strong>
      </div>
    ` : ''}
    ${totals.pointsDiscount > 0 ? `
      <div class="summary-item discount">
        <span>خصم النقاط:</span>
        <strong style="color: var(--success-color);">-${totals.pointsDiscount.toFixed(2)} ر.س</strong>
      </div>
    ` : ''}
    <div class="summary-item total">
      <span>الإجمالي:</span>
      <strong>${totals.total.toFixed(2)} ر.س</strong>
    </div>
  `;

  return summary;
}

/**
 * عرض بطاقة المنتج المفضل
 */
export function createWishlistCard(product, onRemove, onViewDetail) {
  const card = document.createElement('div');
  card.className = 'wishlist-card';
  
  card.innerHTML = `
    <div class="wishlist-card-image">
      <img src="${product.image}" alt="${product.name}">
    </div>
    <div class="wishlist-card-info">
      <h4>${product.name}</h4>
      <p class="wishlist-card-category">${product.category}</p>
      <p class="wishlist-card-price">${product.price} ر.س</p>
      <div class="wishlist-card-rating">
        <span class="stars">${getStarRating(product.rating)}</span>
        <span>${product.rating}</span>
      </div>
    </div>
    <div class="wishlist-card-actions">
      <button class="btn btn-primary view-detail-btn" data-id="${product.id}">
        عرض التفاصيل
      </button>
      <button class="btn btn-danger remove-btn" data-id="${product.id}">
        إزالة
      </button>
    </div>
  `;

  const viewBtn = card.querySelector('.view-detail-btn');
  const removeBtn = card.querySelector('.remove-btn');

  viewBtn.addEventListener('click', () => onViewDetail(product.id));
  removeBtn.addEventListener('click', () => onRemove(product.id));

  return card;
}

/**
 * عرض صف الطلب في الجدول
 */
export function createOrderRow(order) {
  const row = document.createElement('tr');
  
  const itemsCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  
  row.innerHTML = `
    <td>#${order.id}</td>
    <td>${order.date}</td>
    <td>${order.userEmail}</td>
    <td>${itemsCount}</td>
    <td>${order.total.toFixed(2)} ر.س</td>
  `;

  return row;
}

/**
 * عرض صف المنتج في جدول الأدمن
 */
export function createAdminProductRow(product, onEdit, onDelete) {
  const row = document.createElement('tr');
  
  row.innerHTML = `
    <td>${product.id}</td>
    <td>${product.name}</td>
    <td>${product.price} ر.س</td>
    <td>${product.category}</td>
    <td>${product.reviews.length}</td>
    <td>
      <button class="btn btn-sm btn-primary edit-btn" data-id="${product.id}">✏️ تعديل</button>
      <button class="btn btn-sm btn-danger delete-btn" data-id="${product.id}">🗑️ حذف</button>
    </td>
  `;

  const editBtn = row.querySelector('.edit-btn');
  const deleteBtn = row.querySelector('.delete-btn');

  editBtn.addEventListener('click', () => onEdit(product.id));
  deleteBtn.addEventListener('click', () => onDelete(product.id));

  return row;
}

/**
 * عرض نموذج إضافة/تعديل المنتج
 */
export function createProductForm(product = null, categories) {
  const isEdit = !!product;
  const title = isEdit ? 'تعديل المنتج' : 'إضافة منتج جديد';
  
  const formHTML = `
    <form id="product-form" class="admin-form">
      <div class="form-group">
        <label>اسم المنتج:</label>
        <input type="text" name="name" value="${isEdit ? product.name : ''}" required>
      </div>
      
      <div class="form-group">
        <label>السعر:</label>
        <input type="number" name="price" step="0.01" value="${isEdit ? product.price : ''}" required>
      </div>
      
      <div class="form-group">
        <label>الفئة:</label>
        <select name="category" required>
          <option value="">اختر الفئة</option>
          ${categories.map(cat => `
            <option value="${cat}" ${isEdit && product.category === cat ? 'selected' : ''}>
              ${cat}
            </option>
          `).join('')}
        </select>
      </div>
      
      <div class="form-group">
        <label>رابط الصورة:</label>
        <input type="url" name="image" value="${isEdit ? product.image : ''}" required>
      </div>
      
      <div class="form-group">
        <label>الوصف:</label>
        <textarea name="description" required>${isEdit ? product.description : ''}</textarea>
      </div>
      
      <div class="form-group">
        <label>الألوان (مفصولة بفاصلة):</label>
        <input type="text" name="colors" value="${isEdit ? product.colors.join(', ') : ''}" required>
      </div>
      
      <div class="form-group">
        <label>المقاسات (مفصولة بفاصلة):</label>
        <input type="text" name="sizes" value="${isEdit ? product.sizes.join(', ') : ''}" required>
      </div>
      
      <button type="submit" class="btn btn-primary">${title}</button>
    </form>
  `;

  return formHTML;
}

/**
 * عرض نموذج تسجيل الدخول
 */
export function createLoginForm() {
  const form = document.createElement('div');
  form.className = 'login-modal';
  
  form.innerHTML = `
    <div class="login-container">
      <div class="login-tabs">
        <button class="login-tab-btn active" data-tab="user">المستخدم</button>
        <button class="login-tab-btn" data-tab="admin">الأدمن</button>
      </div>
      
      <!-- تبويب المستخدم -->
      <div class="login-tab-content active" data-tab="user">
        <h2>دخول المستخدم</h2>
        <form id="user-login-form">
          <div class="form-group">
            <input type="email" placeholder="البريد الإلكتروني" id="user-email" required>
          </div>
          <div class="form-group">
            <input type="password" placeholder="كلمة المرور" id="user-password" required>
          </div>
          <button type="submit" class="btn btn-primary" id="user-login-btn">دخول</button>
          <p class="login-toggle">ليس لديك حساب؟ <a href="#" id="switch-to-register">إنشاء حساب</a></p>
        </form>
        
        <!-- نموذج التسجيل -->
        <form id="user-register-form" style="display: none;">
          <div class="form-group">
            <input type="text" placeholder="اسمك الكامل" id="register-name" required>
          </div>
          <div class="form-group">
            <input type="email" placeholder="البريد الإلكتروني" id="register-email" required>
          </div>
          <div class="form-group">
            <input type="password" placeholder="كلمة المرور" id="register-password" required>
          </div>
          <button type="submit" class="btn btn-primary" id="user-register-btn">إنشاء حساب</button>
          <p class="login-toggle">لديك حساب بالفعل؟ <a href="#" id="switch-to-login">دخول</a></p>
        </form>
      </div>
      
      <!-- تبويب الأدمن -->
      <div class="login-tab-content" data-tab="admin">
        <h2>دخول الأدمن</h2>
        <form id="admin-login-form">
          <div class="form-group">
            <input type="email" placeholder="البريد الإلكتروني" id="admin-email" required>
          </div>
          <div class="form-group">
            <input type="password" placeholder="كلمة المرور" id="admin-password" required>
          </div>
          <div class="form-group">
            <input type="password" placeholder="الرمز السري" id="admin-code" required>
          </div>
          <button type="submit" class="btn btn-primary" id="admin-login-btn">دخول</button>
        </form>
      </div>
    </div>
  `;

  return form;
}

/**
 * إنشاء بطاقة الإحصائية
 */
export function createStatCard(label, value, icon) {
  const card = document.createElement('div');
  card.className = 'stat-card';
  
  card.innerHTML = `
    <div class="stat-icon">${icon}</div>
    <div class="stat-content">
      <p class="stat-label">${label}</p>
      <p class="stat-value">${value}</p>
    </div>
  `;

  return card;
}
