import { query, request } from './client.js'

const post = (path, body) => request(path, { method: 'POST', body })
const put = (path, body) => request(path, { method: 'PUT', body })
const del = (path) => request(path, { method: 'DELETE' })

export const api = {
  // Individual 1
  login: (body) => post('/auth/login', body),
  register: (body) => post('/auth/register', body),
  getProfile: () => request('/profile'),
  getProducts: (p) => request(`/products${query(p)}`),
  getProduct: (id) => request(`/products/${id}`),
  getAlternatives: (id) => request(`/products/${id}/alternatives`),
  // Individual 3
  getCategories: () => request('/categories'),
  createCategory: (body) => post('/categories', body),
  updateCategory: (id, body) => put(`/categories/${id}`, body),
  deleteCategory: (id) => del(`/categories/${id}`),
  createProduct: (body) => post('/products', body),
  updateProduct: (id, body) => put(`/products/${id}`, body),
  deleteProduct: (id) => del(`/products/${id}`),
  adjustStock: (id, delta) => request(`/products/${id}/stock`, { method: 'PATCH', body: { delta } }),
  getLowStock: () => request('/products/low-stock'),
    checkout: (body) => post('/orders', body),
    readPrescription: (form) => post('/prescriptions', form),
  // Individual 5
  getMyOrders: (p) => request(`/orders/my${query(p)}`),
  cancelOrder: (id) => post(`/orders/my/${id}/cancel`),
  getAllOrders: (p) => request(`/admin/orders${query(p)}`),
  orderAction: (id, action, body) => post(`/admin/orders/${id}/${action}`, body),
  getDashboard: () => request('/admin/reports/dashboard'),
  getSummary: (p) => request(`/admin/reports/summary${query(p)}`),
  getRevenue: (p) => request(`/admin/reports/revenue${query(p)}`),
  getTopProducts: (p) => request(`/admin/reports/top-products${query(p)}`),
    getInvoice: (id) => request(`/orders/${id}/receipt`, { blob: true }),
    getPrescriptionImage: (orderId, imageId) => request(`/admin/orders/${orderId}/prescription-images/${imageId}`, { blob: true }),
}
