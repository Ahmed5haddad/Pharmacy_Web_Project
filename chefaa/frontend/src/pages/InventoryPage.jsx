import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/index.js'
import { useNotify } from '../context/NotificationContext.jsx'
import { useLoad } from '../components/useLoad.js'
import Pagination from '../components/Pagination.jsx'
import ProductForm from '../components/ProductForm.jsx'
import CategoryManager from '../components/CategoryManager.jsx'
import LowStockAlert from '../components/LowStockAlert.jsx'
import { Button, Card, LoadState, PageTitle } from '../components/ui.jsx'

function StockAdjuster({ product, onAdjust }) {
  const [delta, setDelta] = useState('')
  const n = Number(delta)
  return (
    <form className="flex gap-1" onSubmit={(e) => { e.preventDefault(); onAdjust(n).then((ok) => ok && setDelta('')) }}>
      <input type="number" step="1" aria-label={`Stock change for ${product.name}`} placeholder="+/−" className="field !w-20" value={delta} onChange={(e) => setDelta(e.target.value)} />
      <Button type="submit" variant="ghost" disabled={!Number.isInteger(n) || n === 0}>Apply</Button>
    </form>
  )
}

export default function InventoryPage() {
  const notify = useNotify()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [version, setVersion] = useState(0)

  const loadProducts = useCallback(() => api.getProducts({ search, page, pageSize: 10 }), [search, page, version])
  const loadCategories = useCallback(() => api.getCategories(), [version])
  const products = useLoad(loadProducts)
  const categories = useLoad(loadCategories)

  // if the last product on a page was deleted, go back one page
  useEffect(() => {
    if (page > 1 && products.data?.items.length === 0) setPage(page - 1)
  }, [products.data, page])

  // run a change, notify, then reload every list on the page
  async function run(action, message) {
    try {
      await action()
      notify(message)
      setVersion((v) => v + 1)
      return true
    } catch (e) {
      notify(e.message, 'error')
      return false
    }
  }

  const save = (body) =>
    run(() => (editing ? api.updateProduct(editing.productId, body) : api.createProduct(body)), 'Product saved.')
      .then((ok) => { if (ok) setEditing(null); return ok })

  function remove(p) {
    if (window.confirm(`Delete ${p.name}?`)) run(() => api.deleteProduct(p.productId), 'Product deleted.')
  }

  return (
    <>
      <PageTitle>Product &amp; Inventory Management</PageTitle>
      <LowStockAlert version={version} />
      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <ProductForm key={editing?.productId ?? 'new'} product={editing} categories={categories.data ?? []} onSave={save} onCancel={() => setEditing(null)} />
        <CategoryManager categories={categories.data ?? []} run={run} />
      </div>
      <LoadState {...categories} data={categories.data} onRetry={categories.reload} />
      <input type="search" aria-label="Search products" placeholder="Search by name or active ingredient" className="field mb-3" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
      <LoadState {...products} onRetry={products.reload} />
      {products.data && (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-slate-500"><th>Product</th><th>Category</th><th>Price</th><th>Available</th><th>Adjust stock</th><th>Actions</th></tr></thead>
            <tbody>
              {products.data.items.map((p) => (
                <tr key={p.productId} className="border-t border-slate-100">
                  <td className="py-2">{p.name}<br /><span className="text-xs text-slate-500">{p.activeIngredient}</span></td>
                  <td>{p.categoryName}</td>
                  <td>{p.price}</td>
                  <td className={p.stockStatus === 'InStock' ? '' : 'font-bold text-warning'}>{p.stockQuantity}</td>
                  <td><StockAdjuster product={p} onAdjust={(delta) => run(() => api.adjustStock(p.productId, delta), 'Stock updated.')} /></td>
                  <td className="space-x-1 whitespace-nowrap">
                    <Button variant="ghost" onClick={() => setEditing(p)}>Edit</Button>
                    <Button variant="danger" onClick={() => remove(p)}>Delete</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.data.items.length === 0 && <p className="py-4 text-center text-slate-500">No products found.</p>}
        </Card>
      )}
      <Pagination page={page} totalPages={products.data?.totalPages ?? 0} onChange={setPage} />
    </>
  )
}
