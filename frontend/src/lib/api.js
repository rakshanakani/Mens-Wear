import { SEED_CATEGORIES, SEED_PRODUCTS } from '../data/seedData';

const STORAGE_KEY = 'kora_men_store_v1';

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupted storage
  }
  const initial = {
    categories: SEED_CATEGORIES,
    products: SEED_PRODUCTS,
    users: [
      {
        id: 1,
        supabase_uid: 'demo-admin',
        email: 'admin@koramen.in',
        name: 'Admin User',
        phone: '+91 98765 00000',
        role: 'admin',
        created_at: new Date().toISOString(),
      },
    ],
    currentUserId: null,
    carts: {},
    wishlists: {},
    orders: [],
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function getCurrentUser(store) {
  if (!store.currentUserId) return null;
  return store.users.find((u) => u.id === store.currentUserId) || null;
}

function enrichProduct(p, categories) {
  const cat = categories.find((c) => c.id === Number(p.category_id));
  return {
    ...p,
    category_name: cat?.name || 'Menswear',
    category_slug: cat?.slug || 'menswear',
    primary_image: p.images?.[0] || '',
  };
}

function makeError(status, message) {
  const err = new Error(message);
  err.response = { status, data: { message } };
  return err;
}

function triggerEmailNotification(endpoint, order) {
  const base = import.meta.env.VITE_API_URL || '';
  fetch(`${base}/api/notify/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ order }),
  }).catch((err) => console.warn('Email notification skipped:', err.message));
}

/**
 * In-browser REST API layer backed by localStorage + Express SMTP notifications.
 */
const api = {
  async get(url) {
    const store = loadStore();
    const [path, queryStr] = url.split('?');
    const params = new URLSearchParams(queryStr || '');

    if (path === '/auth/me') {
      const user = getCurrentUser(store);
      if (!user) throw makeError(401, 'Not authenticated');
      return { data: { user } };
    }

    if (path === '/categories') {
      const categories = store.categories.map((c) => ({
        ...c,
        product_count: store.products.filter((p) => p.category_id === c.id && p.status === 'active').length,
      }));
      return { data: { categories } };
    }

    if (path === '/products') {
      const includeAll = params.get('includeAll') === 'true';
      const category = params.get('category') || '';
      const search = (params.get('search') || '').toLowerCase();
      const brand = params.get('brand') || '';
      const size = params.get('size') || '';
      const color = params.get('color') || '';
      const minPrice = params.get('minPrice') ? Number(params.get('minPrice')) : null;
      const maxPrice = params.get('maxPrice') ? Number(params.get('maxPrice')) : null;
      const newArrivals = params.get('newArrivals') === 'true';
      const bestSellers = params.get('bestSellers') === 'true';
      const sort = params.get('sort') || 'newest';
      const page = Math.max(1, Number(params.get('page') || 1));
      const limit = Math.max(1, Number(params.get('limit') || 12));

      let list = store.products.map((p) => enrichProduct(p, store.categories));
      if (!includeAll) list = list.filter((p) => p.status === 'active');
      if (category) {
        list = list.filter((p) => String(p.category_id) === category || p.category_slug === category);
      }
      if (search) {
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(search) ||
            p.brand.toLowerCase().includes(search) ||
            p.description.toLowerCase().includes(search)
        );
      }
      if (brand) list = list.filter((p) => p.brand === brand);
      if (size) list = list.filter((p) => p.sizes.includes(size));
      if (color) list = list.filter((p) => p.colors.includes(color));
      if (minPrice !== null) list = list.filter((p) => (p.discount_price || p.price) >= minPrice);
      if (maxPrice !== null) list = list.filter((p) => (p.discount_price || p.price) <= maxPrice);
      if (newArrivals) list = list.filter((p) => p.is_new_arrival);
      if (bestSellers) list = list.filter((p) => p.is_best_seller);

      if (sort === 'price_asc') list.sort((a, b) => (a.discount_price || a.price) - (b.discount_price || b.price));
      else if (sort === 'price_desc') list.sort((a, b) => (b.discount_price || b.price) - (a.discount_price || a.price));
      else if (sort === 'popular') list.sort((a, b) => b.sales_count - a.sales_count);
      else list.sort((a, b) => b.id - a.id);

      const total = list.length;
      const paginated = list.slice((page - 1) * limit, page * limit);
      const brands = [...new Set(store.products.map((p) => p.brand))].sort();

      return {
        data: {
          products: paginated,
          brands,
          pagination: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
        },
      };
    }

    if (path.startsWith('/products/')) {
      const id = Number(path.split('/')[2]);
      const found = store.products.find((p) => p.id === id);
      if (!found) throw makeError(404, 'Product not found');
      const product = enrichProduct(found, store.categories);
      const related = store.products
        .filter((p) => p.category_id === found.category_id && p.id !== found.id)
        .slice(0, 4)
        .map((p) => enrichProduct(p, store.categories));
      return { data: { product, related } };
    }

    if (path === '/cart') {
      const user = getCurrentUser(store);
      if (!user) return { data: { items: [], subtotal: 0 } };
      const items = (store.carts[user.id] || []).map((ci) => {
        const prod = store.products.find((p) => p.id === ci.product_id);
        const unit_price = prod ? Number(prod.discount_price ?? prod.price) : 0;
        return {
          ...ci,
          name: prod?.name || 'Product',
          brand: prod?.brand || '',
          image: prod?.images?.[0] || '',
          unit_price,
        };
      });
      const subtotal = items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
      return { data: { items, subtotal } };
    }

    if (path === '/wishlist') {
      const user = getCurrentUser(store);
      if (!user) return { data: { items: [] } };
      const ids = store.wishlists[user.id] || [];
      const items = store.products.filter((p) => ids.includes(p.id));
      return { data: { items } };
    }

    if (path === '/orders/my') {
      const user = getCurrentUser(store);
      if (!user) return { data: { orders: [] } };
      return { data: { orders: store.orders.filter((o) => o.user_id === user.id) } };
    }

    if (path.startsWith('/orders/track/')) {
      const orderNum = decodeURIComponent(path.replace('/orders/track/', '')).toLowerCase();
      const found = store.orders.find((o) => o.order_number.toLowerCase() === orderNum);
      if (!found) throw makeError(404, `No order found with ID "${orderNum.toUpperCase()}"`);
      return { data: { order: found } };
    }

    if (path === '/orders/admin/stats') {
      const validOrders = store.orders.filter((o) => o.order_status !== 'cancelled');
      const totalSales = validOrders.reduce((s, o) => s + Number(o.total_amount), 0);
      const lowStockCount = store.products.filter((p) => p.stock <= 10).length;
      const salesChart = [
        { date: 'Week 1', revenue: 18500, orders: 6 },
        { date: 'Week 2', revenue: 26400, orders: 9 },
        { date: 'Week 3', revenue: 31200, orders: 11 },
        { date: 'This Week', revenue: Math.max(12000, totalSales), orders: Math.max(4, validOrders.length) },
      ];
      return {
        data: {
          stats: {
            totalSales,
            totalOrders: store.orders.length,
            totalUsers: store.users.length,
            lowStockCount,
          },
          salesChart,
        },
      };
    }

    if (path === '/orders') {
      return { data: { orders: store.orders } };
    }

    if (path === '/users') {
      return { data: { users: store.users } };
    }

    throw makeError(404, `Route not found: ${path}`);
  },

  async post(url, body = {}) {
    const store = loadStore();

    if (url === '/auth/sync') {
      const user = getCurrentUser(store);
      if (!user) throw makeError(401, 'Not authenticated');
      Object.assign(user, body);
      saveStore(store);
      return { data: { user } };
    }

    if (url === '/categories') {
      const slug = body.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
      const cat = { id: Date.now(), ...body, slug };
      store.categories.push(cat);
      saveStore(store);
      return { data: { category: cat } };
    }

    if (url === '/products/upload') {
      const file = body.get ? body.get('image') : null;
      if (!file) throw makeError(400, 'No file provided');
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      return { data: { url: dataUrl } };
    }

    if (url === '/products') {
      const newProd = { id: Date.now(), rating: 4.6, sales_count: 0, ...body };
      store.products.unshift(newProd);
      saveStore(store);
      return { data: { id: newProd.id } };
    }

    if (url === '/cart') {
      const user = getCurrentUser(store);
      if (!user) throw makeError(401, 'Please sign in first');
      if (!store.carts[user.id]) store.carts[user.id] = [];
      const existing = store.carts[user.id].find(
        (i) =>
          i.product_id === body.product_id &&
          i.selected_size === (body.selected_size || 'M') &&
          i.selected_color === (body.selected_color || 'Black')
      );
      if (existing) existing.quantity += body.quantity || 1;
      else {
        store.carts[user.id].push({
          id: Date.now(),
          product_id: body.product_id,
          quantity: body.quantity || 1,
          selected_size: body.selected_size || 'M',
          selected_color: body.selected_color || 'Black',
        });
      }
      saveStore(store);
      return api.get('/cart');
    }

    if (url === '/wishlist') {
      const user = getCurrentUser(store);
      if (!user) throw makeError(401, 'Please sign in first');
      if (!store.wishlists[user.id]) store.wishlists[user.id] = [];
      const idx = store.wishlists[user.id].indexOf(body.product_id);
      let wishlisted = false;
      if (idx >= 0) store.wishlists[user.id].splice(idx, 1);
      else {
        store.wishlists[user.id].push(body.product_id);
        wishlisted = true;
      }
      saveStore(store);
      return { data: { wishlisted } };
    }

    if (url === '/orders/razorpay-order') {
      return {
        data: {
          razorpay_order_id: `order_test_${Date.now()}`,
          amount: Math.round(Number(body.amount) * 100),
          currency: 'INR',
          test_mode: true,
        },
      };
    }

    if (url === '/orders') {
      const user = getCurrentUser(store);
      if (!user) throw makeError(401, 'Please sign in first');
      const cartRes = await api.get('/cart');
      const items = cartRes.data.items;
      if (!items.length) throw makeError(400, 'Your cart is empty');

      const subtotal = cartRes.data.subtotal;
      const shipping_fee = subtotal >= 1999 ? 0 : 99;
      const total_amount = subtotal + shipping_fee;

      const order = {
        id: Date.now(),
        order_number: `WV-${Date.now().toString().slice(-6)}`,
        user_id: user.id,
        customer_name: user.name,
        customer_email: body.customer_email || user.email,
        subtotal,
        shipping_fee,
        total_amount,
        ...body,
        payment_status: body.payment_method === 'cod' ? 'pending' : 'paid',
        order_status: 'placed',
        created_at: new Date().toISOString(),
        items: items.map((i) => ({
          id: i.id,
          product_id: i.product_id,
          product_name: i.name,
          product_image: i.image,
          quantity: i.quantity,
          unit_price: i.unit_price,
          selected_size: i.selected_size,
          selected_color: i.selected_color,
        })),
      };

      for (const item of items) {
        const prod = store.products.find((p) => p.id === item.product_id);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - item.quantity);
          prod.sales_count += item.quantity;
        }
      }

      store.orders.unshift(order);
      store.carts[user.id] = [];
      saveStore(store);
      triggerEmailNotification('order-placed', order);
      if (order.payment_status === 'paid') {
        triggerEmailNotification('payment-update', order);
      }
      return { data: { order } };
    }

    throw makeError(404, `Route not found: ${url}`);
  },

  async put(url, body = {}) {
    const store = loadStore();

    if (url.startsWith('/categories/')) {
      const id = Number(url.split('/')[2]);
      const cat = store.categories.find((c) => c.id === id);
      if (!cat) throw makeError(404, 'Category not found');
      Object.assign(cat, body);
      saveStore(store);
      return { data: { category: cat } };
    }

    if (url.startsWith('/products/')) {
      const id = Number(url.split('/')[2]);
      const prod = store.products.find((p) => p.id === id);
      if (!prod) throw makeError(404, 'Product not found');
      Object.assign(prod, body);
      saveStore(store);
      return { data: { message: 'Updated' } };
    }

    if (url.startsWith('/cart/')) {
      const user = getCurrentUser(store);
      const itemId = Number(url.split('/')[2]);
      const cart = store.carts[user?.id] || [];
      if (body.quantity <= 0) {
        store.carts[user.id] = cart.filter((i) => i.id !== itemId);
      } else {
        const item = cart.find((i) => i.id === itemId);
        if (item) item.quantity = body.quantity;
      }
      saveStore(store);
      return api.get('/cart');
    }

    if (url.startsWith('/orders/') && url.endsWith('/status')) {
      const id = Number(url.split('/')[2]);
      const order = store.orders.find((o) => o.id === id);
      if (!order) throw makeError(404, 'Order not found');
      const prevOrderStatus = order.order_status;
      const prevPaymentStatus = order.payment_status;
      Object.assign(order, body);
      saveStore(store);
      if (body.order_status && body.order_status !== prevOrderStatus) {
        triggerEmailNotification('order-status', order);
      }
      if (body.payment_status && body.payment_status !== prevPaymentStatus) {
        triggerEmailNotification('payment-update', order);
      }
      return { data: { message: 'Order updated' } };
    }

    if (url.startsWith('/users/') && url.endsWith('/role')) {
      const id = Number(url.split('/')[2]);
      const user = store.users.find((u) => u.id === id);
      if (!user) throw makeError(404, 'User not found');
      user.role = body.role;
      saveStore(store);
      return { data: { message: 'Role updated' } };
    }

    throw makeError(404, `Route not found: ${url}`);
  },

  async delete(url) {
    const store = loadStore();

    if (url.startsWith('/categories/')) {
      const id = Number(url.split('/')[2]);
      store.categories = store.categories.filter((c) => c.id !== id);
      saveStore(store);
      return { data: { message: 'Deleted' } };
    }

    if (url.startsWith('/products/')) {
      const id = Number(url.split('/')[2]);
      store.products = store.products.filter((p) => p.id !== id);
      saveStore(store);
      return { data: { message: 'Deleted' } };
    }

    if (url === '/cart') {
      const user = getCurrentUser(store);
      if (user) store.carts[user.id] = [];
      saveStore(store);
      return { data: { items: [], subtotal: 0 } };
    }

    if (url.startsWith('/cart/')) {
      const user = getCurrentUser(store);
      const itemId = Number(url.split('/')[2]);
      if (user) store.carts[user.id] = (store.carts[user.id] || []).filter((i) => i.id !== itemId);
      saveStore(store);
      return api.get('/cart');
    }

    if (url.startsWith('/users/')) {
      const id = Number(url.split('/')[2]);
      store.users = store.users.filter((u) => u.id !== id);
      saveStore(store);
      return { data: { message: 'Deleted' } };
    }

    return { data: { message: 'Deleted' } };
  },
};

export function setLocalSessionUser(email, name, role = 'customer') {
  const store = loadStore();
  let user = store.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    user = {
      id: Date.now(),
      supabase_uid: `local-${Date.now()}`,
      email,
      name: name || email.split('@')[0],
      role,
      created_at: new Date().toISOString(),
    };
    store.users.push(user);
  }
  store.currentUserId = user.id;
  saveStore(store);
  return user;
}

export function clearLocalSessionUser() {
  const store = loadStore();
  store.currentUserId = null;
  saveStore(store);
}

export default api;
