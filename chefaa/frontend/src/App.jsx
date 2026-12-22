import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import CartPage from './pages/CartPage.jsx'
import CatalogPage from './pages/CatalogPage.jsx'
import CheckoutPage from './pages/CheckoutPage.jsx'
import Dashboard from './pages/Dashboard.jsx'
import InventoryPage from './pages/InventoryPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ManageOrders from './pages/ManageOrders.jsx'
import MyOrders from './pages/MyOrders.jsx'
import ProductDetailPage from './pages/ProductDetailPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import RevenueSummary from './pages/RevenueSummary.jsx'
import PrescriptionPage from './pages/PrescriptionPage.jsx'
import BranchesPage from './pages/BranchesPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route element={<ProtectedRoute roles={['Customer']} />}>
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/prescription" element={<PrescriptionPage />} />
                  <Route path="/branches" element={<BranchesPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/my-orders" element={<MyOrders />} />
        </Route>
        <Route element={<ProtectedRoute roles={['Admin']} />}>
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/admin/inventory" element={<InventoryPage />} />
          <Route path="/admin/orders" element={<ManageOrders />} />
          <Route path="/admin/revenue" element={<RevenueSummary />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
