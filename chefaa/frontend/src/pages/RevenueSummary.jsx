import { useCallback, useState } from 'react'
import { api } from '../api/index.js'
import { useLoad } from '../components/useLoad.js'
import { Card, LoadState } from '../components/ui.jsx'
import { date, money } from '../utils/format.js'

export default function RevenueSummary() {
  const [range, setRange] = useState({ from: '', to: '' })
  const invalid = range.from && range.to && range.from > range.to
  const load = useCallback(async () => {
    if (invalid) return null
    const [summary, series, topProducts] = await Promise.all([api.getSummary(range), api.getRevenue(range), api.getTopProducts(range)])
    return { ...summary, topProducts, revenueByDay: series.filter((d) => d.revenue > 0) }
  }, [range, invalid])
  const { data, error, loading, reload } = useLoad(load)
  const max = Math.max(1, ...(data?.revenueByDay.map((d) => d.revenue) ?? []))

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Revenue Summary</h1>
      <p className="mb-3 text-sm text-slate-500">Delivered orders. With no dates chosen, the last 30 days are shown.</p>
      <div className="mb-4 flex flex-wrap items-end gap-3 text-sm">
        {['from', 'to'].map((k) => (
          <label key={k} className="flex flex-col capitalize">
            {k}
            <input type="date" value={range[k]} onChange={(e) => setRange({ ...range, [k]: e.target.value })} className="rounded-md border border-slate-300 bg-white px-3 py-1.5" />
          </label>
        ))}
      </div>
      {invalid && <p role="alert" className="text-red-700">"From" date must be before "To" date.</p>}
      {!invalid && <LoadState loading={loading} error={error} data={data} onRetry={reload} />}
      {!invalid && data && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Card><p className="text-sm text-slate-500">Total revenue</p><p data-testid="revenue" className="text-2xl font-bold">{money(data.revenue)}</p></Card>
            <Card><p className="text-sm text-slate-500">Delivered orders</p><p className="text-2xl font-bold">{data.deliveredOrders}</p></Card>
            <Card><p className="text-sm text-slate-500">Average order value</p><p className="text-2xl font-bold">{money(data.averageOrderValue)}</p></Card>
          </div>
          {data.revenueByDay.length === 0 ? (
            <Card className="mt-4 text-center text-slate-500">No sales in this period.</Card>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Card>
                <h2 className="mb-3 font-semibold">Revenue by day</h2>
                {data.revenueByDay.map((d) => (
                  <div key={d.period} className="mb-2 text-sm">
                    <div className="flex justify-between"><span>{date(d.period)}</span><span>{money(d.revenue)}</span></div>
                    <progress aria-label={`Revenue on ${d.period}`} className="h-2 w-full accent-brand" value={d.revenue} max={max} />
                  </div>
                ))}
              </Card>
              <Card>
                <h2 className="mb-3 font-semibold">Top products</h2>
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-slate-500"><th>Product</th><th>Qty</th><th className="text-right">Revenue</th></tr></thead>
                  <tbody>
                    {data.topProducts.map((p) => (
                      <tr key={p.productId} className="border-t border-slate-100"><td className="py-1">{p.name}</td><td>{p.unitsSold}</td><td className="text-right">{money(p.revenue)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </div>
          )}
        </>
      )}
    </>
  )
}
