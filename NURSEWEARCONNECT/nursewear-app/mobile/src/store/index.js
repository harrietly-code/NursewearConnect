import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI, productsAPI, ordersAPI, favoritesAPI, messagesAPI, notificationsAPI } from '../services/api';

const useStore = create((set, get) => ({
  // ─── Auth ─────────────────────────────────────────────────────────────────
  user: null,
  token: null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await authAPI.login(email, password);
      const { token, user } = res.data;
      await AsyncStorage.setItem('nwc_token', token);
      set({ user, token, isLoading: false });
      get().loadAll();
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed';
      set({ error: msg, isLoading: false });
      return { success: false, error: msg };
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const res = await authAPI.register(data);
      const { token, user } = res.data;
      if (token) {
        await AsyncStorage.setItem('nwc_token', token);
        set({ user, token, isLoading: false });
        get().loadAll();
      } else {
        set({ isLoading: false }); // vendor awaiting approval
      }
      return { success: true, message: res.data.message };
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed';
      set({ error: msg, isLoading: false });
      return { success: false, error: msg };
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem('nwc_token');
    set({ user: null, token: null, products: [], cart: [], orders: [], favorites: [] });
  },

  loadSession: async () => {
    const token = await AsyncStorage.getItem('nwc_token');
    if (token) {
      try {
        const res = await authAPI.me();
        set({ user: res.data, token });
        get().loadAll();
      } catch {
        await AsyncStorage.removeItem('nwc_token');
      }
    }
  },

  updateProfile: async (data) => {
    try {
      await authAPI.updateMe(data);
      const res = await authAPI.me();
      set({ user: res.data });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || 'Update failed' };
    }
  },

  // ─── Products ─────────────────────────────────────────────────────────────
  products: [],
  categories: ['All', 'Scrubs', 'Lab Coats', 'Jackets', 'Shoes', 'Accessories'],
  featuredProducts: [],
  selectedProduct: null,
  activeCategory: 'All',
  searchQuery: '',
  productsLoading: false,

  loadProducts: async (params = {}) => {
    set({ productsLoading: true });
    try {
      const res = await productsAPI.list(params);
      set({ products: res.data, productsLoading: false });
    } catch { set({ productsLoading: false }); }
  },

  loadFeatured: async () => {
    try {
      const res = await productsAPI.list({ featured: 'true' });
      set({ featuredProducts: res.data });
    } catch {}
  },

  loadCategories: async () => {
    try {
      const res = await productsAPI.categories();
      const names = ['All', ...res.data.map(c => c.name)];
      set({ categories: names });
    } catch {}
  },

  setActiveCategory: (cat) => {
    set({ activeCategory: cat });
    const params = cat !== 'All' ? { category: cat } : {};
    if (get().searchQuery) params.search = get().searchQuery;
    get().loadProducts(params);
  },

  setSearchQuery: (q) => {
    set({ searchQuery: q });
    const params = {};
    if (q) params.search = q;
    if (get().activeCategory !== 'All') params.category = get().activeCategory;
    get().loadProducts(params);
  },

  setSelectedProduct: (product) => set({ selectedProduct: product }),

  // ─── Cart ─────────────────────────────────────────────────────────────────
  cart: [],

  addToCart: (product, quantity = 1, size = null, color = null) => {
    const cart = get().cart;
    const existing = cart.find(i => i.product.id === product.id && i.size === size && i.color === color);
    if (existing) {
      set({ cart: cart.map(i => i === existing ? { ...i, quantity: i.quantity + quantity } : i) });
    } else {
      set({ cart: [...cart, { product, quantity, size, color, embroidery_details: null }] });
    }
  },

  removeFromCart: (productId) => {
    set({ cart: get().cart.filter(i => i.product.id !== productId) });
  },

  updateCartQuantity: (productId, qty) => {
    if (qty < 1) { get().removeFromCart(productId); return; }
    set({ cart: get().cart.map(i => i.product.id === productId ? { ...i, quantity: qty } : i) });
  },

  clearCart: () => set({ cart: [] }),

  // ─── Orders ───────────────────────────────────────────────────────────────
  orders: [],
  ordersLoading: false,

  loadOrders: async () => {
    set({ ordersLoading: true });
    try {
      const res = await ordersAPI.myOrders();
      set({ orders: res.data, ordersLoading: false });
    } catch { set({ ordersLoading: false }); }
  },

  placeOrder: async (shippingAddress) => {
    const cart = get().cart;
    const items = cart.map(i => ({
      product_id: i.product.id,
      quantity: i.quantity,
      size: i.size,
      color: i.color,
      embroidery_details: i.embroidery_details,
      price_at_purchase: i.product.price_kes,
    }));
    const total_amount = items.reduce((sum, i) => sum + (i.price_at_purchase * i.quantity), 0);
    try {
      const res = await ordersAPI.create({ items, shipping_address: shippingAddress, total_amount });
      get().clearCart();
      get().loadOrders();
      return { success: true, order_id: res.data.order_id };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || 'Order failed' };
    }
  },

  // ─── Favorites ────────────────────────────────────────────────────────────
  favorites: [],

  loadFavorites: async () => {
    try {
      const res = await favoritesAPI.list();
      set({ favorites: res.data.map(p => p.id) });
    } catch {}
  },

  toggleFavorite: async (productId) => {
    const favs = get().favorites;
    if (favs.includes(productId)) {
      await favoritesAPI.remove(productId);
      set({ favorites: favs.filter(id => id !== productId) });
    } else {
      await favoritesAPI.add(productId);
      set({ favorites: [...favs, productId] });
    }
  },

  // ─── Messages & Notifications ─────────────────────────────────────────────
  messages: [],
  notifications: [],

  loadMessages: async () => {
    try {
      const res = await messagesAPI.list();
      set({ messages: res.data });
    } catch {}
  },

  sendMessage: async (receiver_id, content) => {
    try {
      await messagesAPI.send({ receiver_id, content });
      get().loadMessages();
      return { success: true };
    } catch { return { success: false }; }
  },

  loadNotifications: async () => {
    try {
      const res = await notificationsAPI.list();
      set({ notifications: res.data });
    } catch {}
  },

  // ─── Load everything ──────────────────────────────────────────────────────
  loadAll: () => {
    get().loadProducts();
    get().loadFeatured();
    get().loadCategories();
    get().loadOrders();
    get().loadFavorites();
    get().loadMessages();
    get().loadNotifications();
  },
}));

export default useStore;
