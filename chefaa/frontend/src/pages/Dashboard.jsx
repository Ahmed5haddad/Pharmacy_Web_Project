import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/index.js'
import { STATUS_LABEL } from '../utils/status.js'
import { useLoad } from '../components/useLoad.js'
import { Card, LoadState } from '../components/ui.jsx'
import { money } from '../utils/format.js'
import LowStockAlert from '../components/LowStockAlert.jsx'

const Stat = ({ label, value }) => (
  <Card><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-bold">{value}</p></Card>
)

export default function Dashboard() {
  const load = useCallback(() => api.getDashboard(), [])
  const { data, error, loading, reload } = useLoad(load)

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Dashboard</h1>
      <LowStockAlert />
      <LoadState loading={loading} error={error} data={data} onRetry={reload} />
      {data && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Orders (last 30 days)" value={data.summary.totalOrders} />
            <Stat label="Delivered revenue (last 30 days)" value={money(data.summary.revenue)} />
            <Stat label="Awaiting approval" value={data.pendingApprovalCount} />
          </div>
          <h2 className="mb-2 mt-6 font-semibold">Orders by status (last 30 days)</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {Object.entries(STATUS_LABEL).map(([key, label]) => (
              <Link key={key} to={`/admin/orders?status=${key}`}>
                <Card className="hover:border-brand">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="text-xl font-bold">{data.summary.ordersByStatus[key] ?? 0}</p>
                </Card>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  )
}
