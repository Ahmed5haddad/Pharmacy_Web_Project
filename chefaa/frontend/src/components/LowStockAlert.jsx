import { useCallback } from 'react'
import { api } from '../api/index.js'
import { useLoad } from './useLoad.js'
import { Alert } from './ui.jsx'

// Admin warning. Change `version` to re-read after a stock change.
export default function LowStockAlert({ version = 0 }) {
  const load = useCallback(() => api.getLowStock(), [version])
  const { data, error } = useLoad(load)
  if (error) return <Alert>Could not check low stock: {error}</Alert>
  if (!data?.length) return null
  return (
    <div role="status" aria-label="Low stock warning" className="mb-4 rounded-md border border-amber-300 bg-warning-light px-3 py-2 text-sm text-warning">
      <strong>Low stock: </strong>
      {data.map((p) => `${p.name} (${p.stockQuantity})`).join(', ')}
    </div>
  )
}
