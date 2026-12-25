const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

export const TOKEN_LOCAL_KEY = 'mlc_jwt_token_v1';
export const TOKEN_SESSION_KEY = 'mlc_jwt_session_v1';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_LOCAL_KEY) || sessionStorage.getItem(TOKEN_SESSION_KEY) || '';
}

export function setStoredToken(token, remember) {
  localStorage.removeItem(TOKEN_LOCAL_KEY);
  sessionStorage.removeItem(TOKEN_SESSION_KEY);
  if (!token) return;
  if (remember) localStorage.setItem(TOKEN_LOCAL_KEY, token);
  else sessionStorage.setItem(TOKEN_SESSION_KEY, token);
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;
  const headers = { ...(options.headers || {}) };
  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers
    });
  } catch (networkErr) {
    const err = new Error('Unable to reach server (Failed to fetch). Check backend URL or CORS settings.');
    err.status = 0;
    throw err;
  }

  const payload = await res.json().catch(() => ({ success: false, message: `HTTP ${res.status}` }));
  if (!res.ok || payload.success === false) {
    const err = new Error(payload.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return payload;
}

export const api = {
  // Public
  getPublicBootstrap: () => request('/public/bootstrap'),
  submitEnquiry: (data) => request('/public/enquiries', { method: 'POST', body: JSON.stringify(data) }),

  // Auth
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request('/auth/me'),
  forgotPassword: (username) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ username }) }),
  resetPassword: (data) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(data) }),
  updateAdminPassword: (id, newPassword) => request(`/auth/admins/${id}/password`, { method: 'PUT', body: JSON.stringify({ newPassword }) }),

  // Admin Bootstrap
  getAdminBootstrap: () => request('/admin/bootstrap'),

  // Products, Categories, Inventory & Orders
  createProduct: (data) => request('/admin/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id, data) => request(`/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  toggleProduct: (id) => request(`/admin/products/${id}/toggle`, { method: 'PATCH' }),
  updatePricing: (id, data) => request(`/admin/products/${id}/pricing`, { method: 'PUT', body: JSON.stringify(data) }),
  uploadProductImage: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return request('/admin/uploads', { method: 'POST', body: fd });
  },

  createCategory: (data) => request('/admin/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id, data) => request(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  reorderCategory: (id, direction) => request(`/admin/categories/${id}/reorder`, { method: 'PATCH', body: JSON.stringify({ direction }) }),
  toggleCategory: (id) => request(`/admin/categories/${id}/toggle`, { method: 'PATCH' }),
  deleteCategory: (id) => request(`/admin/categories/${id}`, { method: 'DELETE' }),
  addSubcategory: (catId, name) => request(`/admin/categories/${catId}/subcategories`, { method: 'POST', body: JSON.stringify({ name }) }),
  deleteSubcategory: (catId, subId) => request(`/admin/categories/${catId}/subcategories/${subId}`, { method: 'DELETE' }),

  adjustStock: (data) => request('/admin/inventory/adjust', { method: 'POST', body: JSON.stringify(data) }),

  createOrder: (data) => request('/admin/orders', { method: 'POST', body: JSON.stringify(data) }),
  markOrderSent: (id) => request(`/admin/orders/${id}/ordered`, { method: 'PATCH' }),
  receiveOrder: (id) => request(`/admin/orders/${id}/receive`, { method: 'PATCH' }),
  cancelOrder: (id) => request(`/admin/orders/${id}/cancel`, { method: 'PATCH' }),

  // Sales & Returns
  createSale: (data) => request('/admin/sales', { method: 'POST', body: JSON.stringify(data) }),
  cancelInvoice: (id) => request(`/admin/invoices/${id}/cancel`, { method: 'PATCH' }),
  removeInvoiceItem: (id, idx) => request(`/admin/invoices/${id}/items/${idx}`, { method: 'DELETE' }),
  createReturn: (data) => request('/admin/returns', { method: 'POST', body: JSON.stringify(data) }),

  // Repairs
  createRepair: (data) => request('/admin/repairs', { method: 'POST', body: JSON.stringify(data) }),
  updateRepair: (id, data) => request(`/admin/repairs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  addRepairSpare: (id, data) => request(`/admin/repairs/${id}/spares`, { method: 'POST', body: JSON.stringify(data) }),
  removeRepairSpare: (id, idx) => request(`/admin/repairs/${id}/spares/${idx}`, { method: 'DELETE' }),

  // Customers, Payments, Expenses, Enquiries, Settings
  createCustomer: (data) => request('/admin/customers', { method: 'POST', body: JSON.stringify(data) }),
  updateCustomer: (id, data) => request(`/admin/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  toggleCustomer: (id) => request(`/admin/customers/${id}/toggle`, { method: 'PATCH' }),
  updateCustomerNotes: (id, notes) => request(`/admin/customers/${id}/notes`, { method: 'PATCH', body: JSON.stringify({ notes }) }),

  recordPayment: (data) => request('/admin/payments', { method: 'POST', body: JSON.stringify(data) }),

  addExpense: (data) => request('/admin/expenses', { method: 'POST', body: JSON.stringify(data) }),
  deleteExpense: (id) => request(`/admin/expenses/${id}`, { method: 'DELETE' }),
  addExpenseCategory: (name) => request('/admin/expense-categories', { method: 'POST', body: JSON.stringify({ name }) }),

  resolveEnquiry: (id) => request(`/admin/enquiries/${id}/resolve`, { method: 'PATCH' }),
  deleteEnquiry: (id) => request(`/admin/enquiries/${id}`, { method: 'DELETE' }),

  updateSettings: (data) => request('/admin/settings', { method: 'PUT', body: JSON.stringify(data) })
};
