import { useState } from 'react'
import { Alert, Button, Card, Field } from './ui.jsx'

const EMPTY = { name: '', activeIngredient: '', categoryId: '', price: '', stockQuantity: '0', imageUrl: '' }

export default function ProductForm({ product, categories, onSave, onCancel }) {
  const [form, setForm] = useState(() => (product ? { ...product, imageUrl: product.imageUrl ?? '' } : EMPTY))
  const [error, setError] = useState('')
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  function submit(e) {
    e.preventDefault()
    const price = Number(form.price)
    const stock = Number(form.stockQuantity)
    const problem =
      !form.name.trim() || !form.activeIngredient.trim() ? 'Name and active ingredient are required.'
      : !form.categoryId ? 'Choose a category.'
      : !(price >= 0.01) ? 'Price must be greater than zero.'
      : !Number.isInteger(stock) || stock < 0 ? 'Stock must be a whole number, 0 or more.'
      : ''
    setError(problem)
    if (problem) return
    onSave({
      name: form.name, activeIngredient: form.activeIngredient, categoryId: Number(form.categoryId),
      price, stockQuantity: stock, imageUrl: form.imageUrl || null,
    }).then((ok) => ok && !product && setForm(EMPTY))
  }

  return (
    <Card>
      <h2 className="mb-2 font-semibold">{product ? 'Edit product' : 'Add product'}</h2>
      <Alert>{error}</Alert>
      <form noValidate onSubmit={submit} aria-label="Product form" className="space-y-2">
        <Field label="Name" name="name" maxLength={200} value={form.name} onChange={change} />
        <Field label="Active ingredient" name="activeIngredient" maxLength={200} value={form.activeIngredient} onChange={change} />
        <label className="block text-sm font-medium">
          Category
          <select name="categoryId" className="field mt-1" value={form.categoryId} onChange={change}>
            <option value="">Choose…</option>
            {categories.map((c) => <option key={c.categoryId} value={c.categoryId}>{c.name}</option>)}
          </select>
        </label>
        <Field label="Price (EGP)" name="price" type="number" step="0.01" value={form.price} onChange={change} />
        {!product && <Field label="Initial stock" name="stockQuantity" type="number" value={form.stockQuantity} onChange={change} />}
              <Field label="Image URL (optional)" name="imageUrl" maxLength={500} value={form.imageUrl} onChange={change} />
              {form.imageUrl && <img src={form.imageUrl} alt="Preview" className="h-36 w-full object-contain" />}
        <div className="flex gap-2">
          <Button type="submit">{product ? 'Save changes' : 'Add product'}</Button>
          {product && <Button variant="ghost" onClick={onCancel}>Cancel</Button>}
        </div>
      </form>
    </Card>
  )
}
