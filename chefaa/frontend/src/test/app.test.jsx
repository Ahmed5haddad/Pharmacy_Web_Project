import { render, screen, waitFor, within, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'
import { CartProvider } from '../context/CartContext.jsx'
import { NotificationProvider } from '../context/NotificationContext.jsx'
import { cartReducer, cartTotal } from '../reducers/cartReducer.js'

// A fake server at the fetch boundary: tests the real API paths, methods and bodies.
let routes, calls
beforeEach(() => {
  localStorage.clear()
  calls = []
  routes = {
    'GET /products/low-stock': [{ productId: 2, name: 'Cataflam', stockQuantity: 5 }],
    'GET /categories': [{ categoryId: 1, name: 'Pain Relief', productCount: 1, requiresPrescription: false }],
  }
  vi.stubGlobal('fetch', vi.fn(async (url, { method, body }) => {
    const path = url.replace('http://localhost:5000/api', '').split('?')[0]
    calls.push({ key: `${method} ${path}`, url, body: body && JSON.parse(body) })
    const hit = routes[`${method} ${path}`]
    const { status = 200, data = hit } = hit?.status ? hit : {}
    if (hit === undefined) return { ok: false, status: 404, json: async () => ({ message: 'Not found' }) }
    return { ok: status < 400, status, json: async () => data, blob: async () => new Blob() }
  }))
})
afterEach(() => vi.unstubAllGlobals())

const token = (role, exp = 4102444800) => `x.${btoa(JSON.stringify({ role, exp }))}.y`
function show(path, role) {
  if (role) localStorage.setItem('token', token(role))
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider><CartProvider><NotificationProvider><App /></NotificationProvider></CartProvider></AuthProvider>
    </MemoryRouter>,
  )
}
const called = (key) => calls.find((c) => c.key === key)
const product = { productId: 1, name: 'Augmentin', activeIngredient: 'Amoxicillin', categoryId: 1, categoryName: 'Antibiotics', price: 140, stockQuantity: 3, stockStatus: 'LowStock', requiresPrescription: true }
const page = (items) => ({ items, page: 1, pageSize: 10, totalCount: items.length, totalPages: 1 })
const order = (orderId, status) => ({ orderId, status, customerName: 'Mona', createdAt: '2026-12-20T10:00:00Z', totalPrice: 90, deliveryAddress: 'Abbassia', items: [{ orderItemId: 1, productName: 'Panadol', quantity: 2, unitPrice: 45 }] })

describe('cart reducer', () => {
  it('adds, caps at stock, removes and totals', () => {
    let s = []
    for (let i = 0; i < 5; i++) s = cartReducer(s, { type: 'add', product })
    expect(s[0].quantity).toBe(3)
    expect(cartTotal(s)).toBe(420)
    s = cartReducer(s, { type: 'setQuantity', productId: 1, quantity: 0 })
    expect(s[0].quantity).toBe(1)
    expect(cartReducer(s, { type: 'remove', productId: 1 })).toEqual([])
  })
  it('sync takes the new price and drops sold-out items', () => {
    const s = cartReducer([], { type: 'add', product })
    expect(cartReducer(s, { type: 'sync', products: [{ ...product, price: 150 }] })[0].price).toBe(150)
    expect(cartReducer(s, { type: 'sync', products: [{ ...product, stockQuantity: 0 }] })).toEqual([])
  })
})

describe('routes and accounts', () => {
  it('sends guests to login and customers away from admin pages', async () => {
    show('/checkout')
    expect(await screen.findByText('Welcome back')).toBeInTheDocument()
  })
  it('keeps a customer out of inventory', async () => {
    routes['GET /products'] = page([])
    show('/admin/inventory', 'Customer')
    expect(await screen.findByText('No products found.')).toBeInTheDocument()
    expect(screen.queryByText('Product & Inventory Management')).toBeNull()
  })
  it('treats an expired token as logged out', async () => {
    localStorage.setItem('token', token('Customer', 1))
    show('/profile')
    expect(await screen.findByText('Welcome back')).toBeInTheDocument()
  })
  it('logs in, stores the token and shows the server error message', async () => {
    routes['POST /auth/login'] = { status: 401, data: { message: 'Invalid email or password.' } }
    show('/login')
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.com')
    await userEvent.type(screen.getByLabelText('Password'), 'secret1')
    await userEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(await screen.findByText('Invalid email or password.')).toBeInTheDocument()
    routes['POST /auth/login'] = { token: token('Customer') }
    routes['GET /products'] = page([product])
    await userEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(await screen.findByText('Augmentin')).toBeInTheDocument()
    expect(localStorage.getItem('token')).toBeTruthy()
  })
})

describe('checkout', () => {
  beforeEach(() => {
    localStorage.setItem('chefaa-cart', JSON.stringify(cartReducer([], { type: 'add', product })))
    routes['GET /products/1'] = product
  })
  const place = () => screen.getByRole('button', { name: 'Place order' })
  const ready = () => waitFor(() => expect(place()).toBeEnabled())

  it('validates, then sends only ids and quantities and empties the cart', async () => {
    routes['POST /orders'] = { status: 201, data: { orderId: 7 } }
    routes['GET /orders/my'] = page([])
    show('/checkout', 'Customer')
    await ready()
    await userEvent.click(place())
    expect(screen.getByRole('alert')).toHaveTextContent('delivery address')
    await userEvent.type(screen.getByLabelText('Delivery address'), '12 Nile Street')
    await userEvent.click(place())
    expect(screen.getByRole('alert')).toHaveTextContent('prescription')
    await userEvent.type(screen.getByLabelText(/Prescription note/), 'Rx 5')
    await userEvent.click(place())
    expect(await screen.findByText('Order #7 placed.')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'My Orders' })).toBeInTheDocument()
    expect(called('POST /orders').body).toEqual({ deliveryAddress: '12 Nile Street', prescriptionNote: 'Rx 5', items: [{ productId: 1, quantity: 1 }] })
    expect(localStorage.getItem('chefaa-cart')).toBe('[]')
  })
  it('keeps the cart and shows the reason when stock runs out', async () => {
    routes['POST /orders'] = { status: 400, data: { message: 'Insufficient stock' } }
    show('/checkout', 'Customer')
    await ready()
    await userEvent.type(screen.getByLabelText('Delivery address'), '12 Nile Street')
    await userEvent.type(screen.getByLabelText(/Prescription note/), 'Rx 5')
    await userEvent.click(place())
    expect(await screen.findByText('Insufficient stock')).toBeInTheDocument()
    expect(localStorage.getItem('chefaa-cart')).toContain('Augmentin')
  })
})

describe('inventory', () => {
  beforeEach(() => { routes['GET /products'] = page([product]) })
  it('shows the low-stock warning and adjusts stock with PATCH', async () => {
    routes['PATCH /products/1/stock'] = product
    show('/admin/inventory', 'Admin')
    expect(await screen.findByRole('status', { name: 'Low stock warning' })).toHaveTextContent('Cataflam (5)')
    await userEvent.type(await screen.findByLabelText('Stock change for Augmentin'), '10')
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }))
    await waitFor(() => expect(called('PATCH /products/1/stock').body).toEqual({ delta: 10 }))
  })
  it('creates a product with numeric fields', async () => {
    routes['POST /products'] = { status: 201, data: product }
    show('/admin/inventory', 'Admin')
    await screen.findByRole('option', { name: 'Pain Relief' })
    const form = within(screen.getByRole('form', { name: 'Product form' }))
    await userEvent.type(form.getByLabelText('Name'), 'Cetal')
    await userEvent.type(form.getByLabelText('Active ingredient'), 'Paracetamol')
    await userEvent.selectOptions(form.getByLabelText('Category'), '1')
    await userEvent.type(form.getByLabelText('Price (EGP)'), '22')
    await userEvent.click(form.getByRole('button', { name: 'Add product' }))
    await waitFor(() => expect(called('POST /products').body).toMatchObject({ categoryId: 1, price: 22, stockQuantity: 0 }))
  })
})

describe('orders and reports', () => {
  it('cancels a pending order and offers the invoice only after confirmation', async () => {
    routes['GET /orders/my'] = page([order(1, 'PendingApproval'), order(2, 'Delivered')])
    routes['POST /orders/my/1/cancel'] = order(1, 'Cancelled')
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    show('/my-orders', 'Customer')
    expect(await screen.findAllByRole('button', { name: 'Download invoice' })).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: 'Cancel order' }))
    await waitFor(() => expect(called('POST /orders/my/1/cancel')).toBeTruthy())
  })
  it('rejects with a reason', async () => {
    routes['GET /admin/orders'] = page([order(3, 'PendingApproval')])
    routes['POST /admin/orders/3/reject'] = order(3, 'Cancelled')
    vi.spyOn(window, 'prompt').mockReturnValue('Unreadable prescription')
    show('/admin/orders', 'Admin')
    await userEvent.click(await screen.findByRole('button', { name: 'Reject' }))
    await waitFor(() => expect(called('POST /admin/orders/3/reject').body).toEqual({ reason: 'Unreadable prescription' }))
  })
  it('reads the dashboard and revenue shapes', async () => {
    routes['GET /admin/reports/dashboard'] = { pendingApprovalCount: 4, summary: { totalOrders: 9, revenue: 500, ordersByStatus: { Delivered: 3 } } }
    const { unmount } = show('/admin', 'Admin')
    expect(await screen.findByText('500 EGP')).toBeInTheDocument()
    unmount()
    routes['GET /admin/reports/summary'] = { revenue: 750, deliveredOrders: 2, averageOrderValue: 375 }
    routes['GET /admin/reports/revenue'] = [{ period: '2026-12-20', revenue: 750 }]
    routes['GET /admin/reports/top-products'] = [{ productId: 1, name: 'Panadol', unitsSold: 3, revenue: 135 }]
    show('/admin/revenue', 'Admin')
    expect(await screen.findByText('Panadol')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('from'), { target: { value: '2026-12-25' } })
    fireEvent.change(screen.getByLabelText('to'), { target: { value: '2026-12-01' } })
    expect(screen.getByRole('alert')).toHaveTextContent('must be before')
  })
})
