import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { api } from '../api/index.js'
import { useCart } from '../context/CartContext.jsx'
import { useNotify } from '../context/NotificationContext.jsx'
import { money } from '../utils/format.js'
import { validateCheckout } from '../utils/validation.js'
import { Alert, Button, Card, PageTitle } from '../components/ui.jsx'

export default function CheckoutPage() {
  const { items, dispatch, total } = useCart()
  const notify = useNotify()
  const navigate = useNavigate()
  const [form, setForm] = useState({ deliveryAddress: '', prescriptionNote: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [checking, setChecking] = useState(true)
  const placed = useRef(false)
  const needsRx = items.some((i) => i.requiresPrescription)

  // review current prices and quantities with the server
  const refresh = useCallback(async (lines) => {
    const results = await Promise.all(lines.map((i) =>
      api.getProduct(i.productId).catch((e) => { if (e.status === 404) return null; throw e })))
    dispatch({ type: 'sync', products: results.filter(Boolean) })
  }, [dispatch])

  useEffect(() => {
    refresh(items).catch((e) => setError(e.message)).finally(() => setChecking(false))
  }, []) // once, when the page opens

  if (items.length === 0 && !checking && !placed.current) return <Navigate to="/cart" replace />

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    const problem = validateCheckout(form, needsRx)
    setError(problem)
    if (problem) return
    setBusy(true)
    try {
      const order = await api.checkout({
        deliveryAddress: form.deliveryAddress.trim(),
        prescriptionNote: form.prescriptionNote.trim() || null,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, substituteFor: i.substituteFor,/*increase*/ prescriptionImageId: i.prescriptionImageId })),
      })
      placed.current = true
      dispatch({ type: 'clear' })
      notify(`Order #${order.orderId} placed.`)
      navigate('/my-orders', { replace: true })
    } catch (err) {
      setError(err.message)
      await refresh(items).catch(() => {}) // stock may have changed
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle>Checkout</PageTitle>
      <Card>
        <ul className="mb-3 text-sm">
          {items.map((i) => <li key={i.productId} className="flex justify-between"><span>{i.quantity} × {i.name}</span><span>{money(i.price * i.quantity)}</span></li>)}
        </ul>
        <p className="mb-4 text-right font-bold">Total: {money(total)}</p>
        <Alert>{error}</Alert>
        <form noValidate onSubmit={submit} className="space-y-3">
          <label className="block text-sm font-medium">
            Delivery address
            <textarea name="deliveryAddress" className="field mt-1" maxLength={500} value={form.deliveryAddress} onChange={change} />
          </label>
          <label className="block text-sm font-medium">
            Prescription note {needsRx ? '(required)' : '(optional)'}
            <textarea name="prescriptionNote" className="field mt-1" maxLength={1000} value={form.prescriptionNote} onChange={change} />
          </label>
          <Button type="submit" className="w-full" disabled={busy || checking}>{busy ? 'Placing order…' : 'Place order'}</Button>
        </form>
      </Card>
    </div>
  )
}
