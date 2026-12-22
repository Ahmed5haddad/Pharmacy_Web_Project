import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api/index.js'
import { ADMIN_ACTIONS, STATUS_LABEL } from '../utils/status.js'
import { useNotify } from '../context/NotificationContext.jsx'
import { useLoad } from '../components/useLoad.js'
import { Button, Card, LoadState, StatusBadge } from '../components/ui.jsx'
import InvoiceButton from '../components/InvoiceButton.jsx'
import Pagination from '../components/Pagination.jsx'
import { date, money } from '../utils/format.js'
import PrescriptionImage from '../components/PrescriptionImage.jsx'

export default function ManageOrders() {
  const notify = useNotify()
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? ''
  const [text, setText] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [busyId, setBusyId] = useState(null)

  // debounce عشان مانبعتش request مع كل حرف
  useEffect(() => {
    const t = setTimeout(() => { setSearch(text); setPage(1) }, 300)
    return () => clearTimeout(t)
  }, [text])

  const load = useCallback(() => api.getAllOrders({ status, search, page, pageSize: 5 }), [status, search, page])
  const { data, error, loading, reload } = useLoad(load)

  // لو آخر طلب في الصفحة خرج من الفلتر، ارجع صفحة
  useEffect(() => {
    if (data && page > 1 && data.items.length === 0) setPage(page - 1)
  }, [data, page])

  async function change(order, { action, label }) {
    let body
    if (action === 'reject') {
      const reason = window.prompt(`Reason for rejecting order #${order.orderId}:`)?.trim()
      if (!reason) return
      body = { reason }
    }
    setBusyId(order.orderId)
    try {
      await api.orderAction(order.orderId, action, body)
      notify(`Order #${order.orderId}: ${label} done.`)
    } catch (e) {
      notify(e.message, 'error')
    } finally {
      setBusyId(null)
      reload()
    }
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Manage Orders</h1>
      <div className="mb-4 flex flex-wrap gap-3">
        <input type="search" aria-label="Search orders" placeholder="Search by customer or order #" value={text} onChange={(e) => setText(e.target.value)} className="min-w-60 flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm" />
        <select aria-label="Filter by status" value={status} onChange={(e) => { setPage(1); setParams(e.target.value ? { status: e.target.value } : {}) }} className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm">
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <LoadState loading={loading} error={error} data={data} onRetry={reload} />
      {data?.items.length === 0 && <Card className="text-center text-slate-500">No orders match.</Card>}
      <div className="space-y-3">
        {data?.items.map((o) => (
          <Card key={o.orderId}>
            <article aria-label={`Order ${o.orderId}`}>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-semibold">#{o.orderId} — {o.customerName}</h2>
                <StatusBadge status={o.status} />
                <span className="text-sm text-slate-500">{date(o.createdAt)}</span>
                <span className="ml-auto font-semibold">{money(o.totalPrice)}</span>
              </div>
                    <p className="mt-1 text-sm text-slate-600">{o.items.map((i) => `${i.quantity} × ${i.productName}`).join(', ')}</p>
                    {o.items.filter((i) => i.substituteFor).map((i) => (
                        <p key={i.orderItemId} className="mt-1 text-sm text-amber-700">
                            {i.productName}: Ai Suggestion {i.substituteFor}
                        </p>
                    ))}
                    {[...new Set(o.items.map((i) => i.prescriptionImageId).filter(Boolean))].map((imageId) => (
                        <PrescriptionImage key={imageId} orderId={o.orderId} imageId={imageId} />
                    ))}
              <p className="text-sm text-slate-500">{o.deliveryAddress}</p>
              {o.prescriptionNote && <p className="mt-2 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">Prescription: {o.prescriptionNote}</p>}
                    {o.statusNote && <p className="text-sm text-slate-500">{o.statusNote}</p>}
                    {o.status === 'PendingApproval' && o.items.some((i) => i.remainingStock === 0) && (
                        <p role="alert" className="mt-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
                            ⚠️ This product will run out after this order:{' '}
                            {o.items.filter((i) => i.remainingStock === 0).map((i) => `${i.productName} (ordered ${i.quantity})`).join('، ')}
                        </p>
                    )}
              <div className="mt-3 flex gap-2">
                {ADMIN_ACTIONS[o.status].map((a) => (
                  <Button key={a.action} variant={a.danger ? 'danger' : 'primary'} disabled={busyId === o.orderId} onClick={() => change(o, a)}>{a.label}</Button>
                ))}
                {o.status !== 'PendingApproval' && o.status !== 'Cancelled' && <InvoiceButton orderId={o.orderId} />}
              </div>
            </article>
          </Card>
        ))}
      </div>
      <Pagination page={page} totalPages={data?.totalPages ?? 0} onChange={setPage} />
    </>
  )
}
