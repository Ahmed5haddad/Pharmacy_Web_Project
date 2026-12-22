import { useCallback, useState } from 'react'
import { api } from '../api/index.js'
import { DELIVERY_STEPS, STATUS_LABEL } from '../utils/status.js'
import { useNotify } from '../context/NotificationContext.jsx'
import { useLoad } from '../components/useLoad.js'
import { Button, Card, LoadState, StatusBadge } from '../components/ui.jsx'
import Pagination from '../components/Pagination.jsx'
import { date, money } from '../utils/format.js'
import InvoiceButton from '../components/InvoiceButton.jsx'

function Tracker({ status }) {
  if (status === 'Cancelled') return null
  const current = DELIVERY_STEPS.indexOf(status)
  return (
    <ol aria-label="Delivery tracking" className="my-3 grid grid-cols-4 gap-1 text-xs">
      {DELIVERY_STEPS.map((step, i) => (
        <li key={step} aria-current={i === current ? 'step' : undefined} className={`border-t-4 pt-1 ${i <= current ? 'border-brand text-slate-800' : 'border-slate-200 text-slate-400'}`}>
          {STATUS_LABEL[step]}
        </li>
      ))}
    </ol>
  )
}

export default function MyOrders() {
  const notify = useNotify()
  const [page, setPage] = useState(1)
  const [busyId, setBusyId] = useState(null)
  const load = useCallback(() => api.getMyOrders({ page, pageSize: 5 }), [page])
  const { data, error, loading, reload } = useLoad(load)

  async function cancel(id) {
    if (!window.confirm(`Cancel order #${id}?`)) return
    setBusyId(id)
    try {
      await api.cancelOrder(id)
      notify(`Order #${id} cancelled.`)
    } catch (e) {
      notify(e.message, 'error')
    } finally {
      setBusyId(null)
      reload() // نعيد التحميل حتى لو فشل: ممكن الصيدلي غيّر الحالة
    }
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">My Orders</h1>
      <LoadState loading={loading} error={error} data={data} onRetry={reload} />
      {data?.items.length === 0 && <Card className="text-center text-slate-500">You have no orders yet.</Card>}
      <div className="space-y-4">
        {data?.items.map((o) => (
          <Card key={o.orderId}>
            <article aria-label={`Order ${o.orderId}`}>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-semibold">Order #{o.orderId}</h2>
                <StatusBadge status={o.status} />
                <span className="text-sm text-slate-500">{date(o.createdAt)}</span>
                <span className="ml-auto font-semibold">{money(o.totalPrice)}</span>
              </div>
              <Tracker status={o.status} />
              <ul className="my-2 text-sm text-slate-600">
                {o.items.map((i) => <li key={i.orderItemId}>{i.quantity} × {i.productName} — {money(i.quantity * i.unitPrice)}</li>)}
              </ul>
              <p className="text-sm text-slate-500">Deliver to: {o.deliveryAddress}</p>
              {o.statusNote && <p className="text-sm text-slate-500">{o.statusNote}</p>}
              <div className="mt-3 flex gap-2">
                {o.status === 'PendingApproval' && (
                  <Button variant="danger" disabled={busyId === o.orderId} onClick={() => cancel(o.orderId)}>Cancel order</Button>
                )}
                {o.status !== 'Cancelled' && o.status !== 'PendingApproval' && <InvoiceButton orderId={o.orderId} />}
              </div>
            </article>
          </Card>
        ))}
      </div>
      <Pagination page={page} totalPages={data?.totalPages ?? 0} onChange={setPage} />
    </>
  )
}
