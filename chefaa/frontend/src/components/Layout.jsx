import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import logo from '../assets/chefaa-logo.png'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { Button } from './ui.jsx'
import { useEffect, useState } from 'react'
import { useNotify } from '../context/NotificationContext.jsx'
import { api } from '../api/index.js'

const LINKS = {
  Guest: [['/', 'Catalog'], ['/login', 'Login'], ['/register', 'Register']],
    Customer: [['/', 'Catalog'], /*increased*/['/prescription', 'Prescription'], /*increased*/['/branches', 'Branches'], ['/cart', 'Cart'], ['/my-orders', 'My Orders'], ['/profile', 'Profile']], 
  Admin: [['/', 'Catalog'], ['/admin', 'Dashboard'], ['/admin/inventory', 'Inventory'], ['/admin/orders', 'Orders'], ['/admin/revenue', 'Revenue'], ['/profile', 'Profile']],
}

export default function Layout() {
  const { user, logout } = useAuth()
  const { count } = useCart()
    const navigate = useNavigate()
    const notify = useNotify()
    const isAdmin = user?.role === 'Admin'
    const [pending, setPending] = useState(0)

    useEffect(() => {
        if (!isAdmin) return
        let stopped = false
        let lastId = null

        async function check() {
            const data = await api.getAllOrders({ status: 'PendingApproval', page: 1, pageSize: 20 })
            if (stopped) return
            setPending(data.totalCount)
            if (lastId === null) {
                if (data.totalCount > 0) notify(`عندك ${data.totalCount} طلب مستني موافقة`)
            } else {
                data.items
                    .filter((o) => o.orderId > lastId)
                    .forEach((o) => notify(`طلب جديد #${o.orderId} من ${o.customerName}`))
            }
            lastId = Math.max(lastId ?? 0, ...data.items.map((o) => o.orderId))
        
        }

        check()
        const timer = setInterval(check, 10000)
        return () => {
            stopped = true
            clearInterval(timer)
        }
    }, [isAdmin, notify])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b-4 border-brand bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
          <Link to="/"><img src={logo} alt="Chefaa" className="h-9" /></Link>
          <nav className="ml-auto flex flex-wrap items-center gap-1">
            {LINKS[user?.role ?? 'Guest'].map(([to, label]) => (
              <NavLink key={to} to={to} end className={({ isActive }) => `rounded-md px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-brand text-white' : 'hover:bg-brand-light'}`}>
                    {to === '/cart' && count > 0 ? `${label} (${count})` : label}
                    {to === '/admin/orders' && pending > 0 && (
                        <span className="ml-1 rounded-full bg-danger px-1.5 text-xs text-white">{pending}</span>
                    )}
              </NavLink>
            ))}
            {user && <Button variant="ghost" onClick={() => { logout(); navigate('/login') }}>Logout</Button>}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6"><Outlet /></main>
      <footer className="py-4 text-center text-xs text-slate-500">© 2026 Chefaa: Online Pharmacy &amp; Healthcare Store</footer>
    </div>
  )
}
