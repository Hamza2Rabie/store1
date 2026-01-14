// ============================================================
// البيانات الافتراضية وإدارة التخزين
// ============================================================

// SALT للتشفير البسيط
const ENCRYPTION_SALT = 'alhenaa_store_2026';

// مفتاح التخزين
const STORAGE_KEY = 'mini_store_v1';

// ============================================================
// دوال التشفير (قبل استخدامها)
// ============================================================

/**
 * تشفير كلمة المرور
 */
function encryptPassword(password) {
  return btoa(password + ENCRYPTION_SALT);
}

/**
 * فك تشفير كلمة المرور
 */
function decryptPassword(encrypted) {
  try {
    const decrypted = atob(encrypted);
    return decrypted.slice(0, -ENCRYPTION_SALT.length);
  } catch (e) {
    return null;
  }
}

// البيانات الافتراضية
const DEFAULT_DATA = {
  // البانر
  banner: {
    title: '🎉 عروض حصرية اليوم',
    description: 'خصم حتى 50% على المنتجات المختارة',
    bgColor: '#e71d36'
  },

  // المنتجات
  products: [
    {
      id: 1,
      name: 'عباية فاخرة - أسود',
      price: 199,
      category: 'عبايات',
      image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=500&fit=crop',
      description: 'عباية سوداء فاخرة من أجود أنواع الأقمشة، تتمتع برقة وحساسية عالية، مناسبة للمناسبات الخاصة والاستخدام اليومي.',
      colors: ['أسود', 'بني'],
      sizes: ['S', 'M', 'L', 'XL'],
      rating: 4.6,
      reviews: [
        { id: 1, name: 'فاطمة أحمد', text: 'منتج رائع جداً، جودة عالية وسعر معقول', rating: 5, date: '2026-01-10' },
        { id: 2, name: 'سارة محمد', text: 'عباية جميلة جداً، توصل سريع', rating: 4, date: '2026-01-08' }
      ]
    },
    {
      id: 2,
      name: 'شنطة يد جلدية',
      price: 129,
      category: 'شنط',
      image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&h=500&fit=crop',
      description: 'شنطة يد من الجلد الطبيعي، تصميم عصري وأنيق، تتسع لجميع احتياجاتك اليومية.',
      colors: ['أسود', 'بيج'],
      sizes: ['Standard'],
      rating: 4.3,
      reviews: [
        { id: 1, name: 'ليلى عبدالله', text: 'شنطة جميلة وتحمل وزن جيد', rating: 4, date: '2026-01-05' }
      ]
    },
    {
      id: 3,
      name: 'إكسسوار ذهبي',
      price: 49,
      category: 'إكسسوارات',
      image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=500&fit=crop',
      description: 'إكسسوار ذهبي فاخر يضيف لمسة أناقة على أي إطلالة.',
      colors: ['ذهبي'],
      sizes: ['One Size'],
      rating: 4.7,
      reviews: []
    },
    {
      id: 4,
      name: 'عباية مطرزة',
      price: 299,
      category: 'عبايات',
      image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=400&h=500&fit=crop',
      description: 'عباية مطرزة بأنماط تقليدية جميلة، تعكس الفن والأصالة.',
      colors: ['أسود', 'بني', 'نبيتي'],
      sizes: ['S', 'M', 'L', 'XL'],
      rating: 4.8,
      reviews: []
    },
    {
      id: 5,
      name: 'شنطة كتف',
      price: 159,
      category: 'شنط',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=500&fit=crop',
      description: 'شنطة كتف عملية وأنيقة، مثالية للعمل والدراسة.',
      colors: ['أسود', 'بني'],
      sizes: ['Standard'],
      rating: 4.4,
      reviews: []
    },
    {
      id: 6,
      name: 'عقد ذهبي فاخر',
      price: 89,
      category: 'إكسسوارات',
      image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=500&fit=crop',
      description: 'عقد ذهبي بتصميم عصري وفاخر.',
      colors: ['ذهبي'],
      sizes: ['One Size'],
      rating: 4.9,
      reviews: []
    }
  ],

  // الفئات
  categories: [
    { id: 1, name: 'كل الأقسام' },
    { id: 2, name: 'عبايات' },
    { id: 3, name: 'شنط' },
    { id: 4, name: 'إكسسوارات' }
  ],

  // المستخدمون
  users: [
    {
      id: 1,
      email: 'user@test.com',
      password: encryptPassword('User@123'),
      name: 'مستخدم تجريبي',
      loyaltyPoints: 250,
      createdAt: '2026-01-01'
    }
  ],

  // المدير الافتراضي
  admin: {
    email: 'admin@store.com',
    password: encryptPassword('Admin@123'),
    secretCode: '1234'
  },

  // السلة الحالية
  cart: [],

  // المفضلة
  wishlist: [],

  // الطلبات
  orders: [
    {
      id: 1,
      date: '2026-01-10',
      items: [
        { productId: 1, quantity: 1, price: 199 }
      ],
      total: 199,
      discount: 0,
      pointsUsed: 0,
      userEmail: 'user@test.com'
    }
  ]
};

// ============================================================
// دوال التخزين
// ============================================================

/**
 * تحميل البيانات من localStorage أو استخدام البيانات الافتراضية
 */
function loadData() {
  // مسح البيانات القديمة لإعادة تهيئة كاملة
  localStorage.removeItem(STORAGE_KEY);
  
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('خطأ في تحميل البيانات:', e);
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
  }
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

/**
 * حفظ البيانات في localStorage
 */
function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('خطأ في حفظ البيانات:', e);
    return false;
  }
}

/**
 * حفظ البيانات تلقائياً كل 30 ثانية
 */
function initAutoSave(appState) {
  setInterval(() => {
    saveData(appState);
  }, 30000);
}

// ============================================================
// دوال المنتجات
// ============================================================

/**
 * الحصول على جميع المنتجات
 */
function getProducts(data) {
  return data.products;
}

/**
 * الحصول على منتج واحد من خلال ID
 */
function getProductById(id, data) {
  return data.products.find(p => p.id === parseInt(id));
}

/**
 * البحث عن المنتجات
 */
function searchProducts(query, data) {
  if (!query.trim()) return data.products;
  
  const lowerQuery = query.toLowerCase();
  return data.products.filter(p =>
    p.name.toLowerCase().includes(lowerQuery) ||
    p.description.toLowerCase().includes(lowerQuery)
  );
}

/**
 * فلترة المنتجات حسب الفئة
 */
function filterByCategory(category, data) {
  if (category === 'كل الأقسام') return data.products;
  return data.products.filter(p => p.category === category);
}

/**
 * فلترة المنتجات حسب السعر
 */
function filterByPrice(products, minPrice, maxPrice) {
  return products.filter(p => p.price >= minPrice && p.price <= maxPrice);
}

/**
 * إضافة منتج جديد (للأدمن)
 */
function addProduct(product, data) {
  const newId = Math.max(...data.products.map(p => p.id), 0) + 1;
  const newProduct = {
    id: newId,
    ...product,
    reviews: [],
    rating: 5
  };
  data.products.push(newProduct);
  saveData(data);
  return newProduct;
}

/**
 * تحديث منتج (للأدمن)
 */
function updateProduct(id, updates, data) {
  const product = getProductById(id, data);
  if (product) {
    Object.assign(product, updates);
    saveData(data);
    return product;
  }
  return null;
}

/**
 * حذف منتج (للأدمن)
 */
function deleteProduct(id, data) {
  const index = data.products.findIndex(p => p.id === parseInt(id));
  if (index !== -1) {
    data.products.splice(index, 1);
    saveData(data);
    return true;
  }
  return false;
}

// ============================================================
// دوال السلة
// ============================================================

/**
 * إضافة منتج للسلة
 */
function addToCart(productId, quantity, color, size, data) {
  const product = getProductById(productId, data);
  if (!product) return false;

  const existingItem = data.cart.find(item =>
    item.productId === productId && item.color === color && item.size === size
  );

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    data.cart.push({
      productId,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity,
      color,
      size
    });
  }

  saveData(data);
  return true;
}

/**
 * حذف منتج من السلة
 */
function removeFromCart(productId, color, size, data) {
  const index = data.cart.findIndex(item =>
    item.productId === productId && item.color === color && item.size === size
  );

  if (index !== -1) {
    data.cart.splice(index, 1);
    saveData(data);
    return true;
  }
  return false;
}

/**
 * تحديث كمية المنتج في السلة
 */
function updateCartQuantity(productId, color, size, quantity, data) {
  const item = data.cart.find(item =>
    item.productId === productId && item.color === color && item.size === size
  );

  if (item) {
    item.quantity = Math.max(1, quantity);
    saveData(data);
    return true;
  }
  return false;
}

/**
 * حساب إجمالي السلة
 */
function calculateCartTotal(data) {
  const subtotal = data.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = Math.floor(subtotal / 500) * 10;
  const pointsDiscount = (data.loyaltyPointsUsed || 0) / 10;
  const total = subtotal - discount - pointsDiscount;
  
  return {
    subtotal,
    discount,
    pointsDiscount,
    total: Math.max(0, total)
  };
}

/**
 * إفراغ السلة
 */
function clearCart(data) {
  data.cart = [];
  data.loyaltyPointsUsed = 0;
  saveData(data);
  return true;
}

// ============================================================
// دوال المفضلة
// ============================================================

/**
 * إضافة للمفضلة
 */
function addToWishlist(productId, data) {
  if (!data.wishlist.includes(productId)) {
    data.wishlist.push(productId);
    saveData(data);
    return true;
  }
  return false;
}

/**
 * إزالة من المفضلة
 */
function removeFromWishlist(productId, data) {
  const index = data.wishlist.indexOf(productId);
  if (index !== -1) {
    data.wishlist.splice(index, 1);
    saveData(data);
    return true;
  }
  return false;
}

/**
 * التحقق من وجود منتج في المفضلة
 */
function isInWishlist(productId, data) {
  return data.wishlist.includes(productId);
}

/**
 * الحصول على منتجات المفضلة
 */
function getWishlistProducts(data) {
  return data.products.filter(p => data.wishlist.includes(p.id));
}

// ============================================================
// دوال المستخدمين
// ============================================================

/**
 * تسجيل مستخدم جديد
 */
function registerUser(email, password, name, data) {
  const existingUser = data.users.find(u => u.email === email);
  if (existingUser) {
    return { success: false, message: 'البريد الإلكتروني مسجل بالفعل' };
  }

  const newUser = {
    id: Math.max(...data.users.map(u => u.id), 0) + 1,
    email,
    password: encryptPassword(password),
    name,
    loyaltyPoints: 0,
    createdAt: new Date().toISOString().split('T')[0]
  };

  data.users.push(newUser);
  saveData(data);
  return { success: true, user: newUser };
}

/**
 * تسجيل دخول المستخدم
 */
function loginUser(email, password, data) {
  const user = data.users.find(u => u.email === email);
  if (!user) {
    return { success: false, message: 'البريد الإلكتروني غير موجود' };
  }

  const decrypted = decryptPassword(user.password);
  if (decrypted !== password) {
    return { success: false, message: 'كلمة المرور غير صحيحة' };
  }

  return { success: true, user };
}

/**
 * تسجيل دخول الأدمن
 */
function loginAdmin(email, password, secretCode, data) {
  if (
    email === data.admin.email &&
    decryptPassword(data.admin.password) === password &&
    secretCode === data.admin.secretCode
  ) {
    return { success: true, message: 'تسجيل دخول الأدمن ناجح' };
  }

  return { success: false, message: 'بيانات الدخول غير صحيحة' };
}

// ============================================================
// دوال الطلبات
// ============================================================

/**
 * إنشاء طلب جديد
 */
function createOrder(userEmail, data) {
  if (data.cart.length === 0) {
    return { success: false, message: 'السلة فارغة' };
  }

  const cartTotal = calculateCartTotal(data);
  const newOrder = {
    id: Math.max(...data.orders.map(o => o.id), 0) + 1,
    date: new Date().toISOString().split('T')[0],
    items: data.cart.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      price: item.price
    })),
    total: cartTotal.total,
    discount: cartTotal.discount,
    pointsUsed: data.loyaltyPointsUsed || 0,
    userEmail
  };

  data.orders.push(newOrder);

  // إضافة نقاط الولاء
  const user = data.users.find(u => u.email === userEmail);
  if (user) {
    user.loyaltyPoints += Math.floor(cartTotal.subtotal);
  }

  clearCart(data);
  saveData(data);

  return { success: true, order: newOrder };
}

/**
 * الحصول على طلبات المستخدم
 */
function getUserOrders(userEmail, data) {
  return data.orders.filter(o => o.userEmail === userEmail);
}

/**
 * الحصول على جميع الطلبات
 */
function getAllOrders(data) {
  return data.orders;
}

// ============================================================
// دوال التقييمات
// ============================================================

/**
 * إضافة تقييم للمنتج
 */
function addProductReview(productId, review, data) {
  const product = getProductById(productId, data);
  if (!product) return false;

  const newReview = {
    id: Math.max(...product.reviews.map(r => r.id), 0) + 1,
    ...review,
    date: new Date().toISOString().split('T')[0]
  };

  product.reviews.push(newReview);

  // تحديث التقييم العام
  const avgRating = product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length;
  product.rating = Math.round(avgRating * 10) / 10;

  saveData(data);
  return newReview;
}

// ============================================================
// دوال البانر
// ============================================================

/**
 * تحديث البانر
 */
function updateBanner(title, description, data) {
  data.banner.title = title;
  data.banner.description = description;
  saveData(data);
  return data.banner;
}

// ============================================================
// تصدير الدوال
// ============================================================

export {
  loadData,
  saveData,
  initAutoSave,
  encryptPassword,
  decryptPassword,
  getProducts,
  getProductById,
  searchProducts,
  filterByCategory,
  filterByPrice,
  addProduct,
  updateProduct,
  deleteProduct,
  addToCart,
  removeFromCart,
  updateCartQuantity,
  calculateCartTotal,
  clearCart,
  addToWishlist,
  removeFromWishlist,
  isInWishlist,
  getWishlistProducts,
  registerUser,
  loginUser,
  loginAdmin,
  createOrder,
  getUserOrders,
  getAllOrders,
  addProductReview,
  updateBanner,
  DEFAULT_DATA
};
