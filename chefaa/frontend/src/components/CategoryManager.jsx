import { useState } from 'react'
import { api } from '../api/index.js'
import { Button, Card, Field } from './ui.jsx'

const EMPTY = { categoryId: null, name: '', description: '', requiresPrescription: false }

export default function CategoryManager({ categories, run }) {
  const [form, setForm] = useState(EMPTY)

  async function submit(e) {
    e.preventDefault()
    const { categoryId, name, description, requiresPrescription } = form
    const body = { name, description, requiresPrescription }
    const ok = await run(() => (categoryId ? api.updateCategory(categoryId, body) : api.createCategory(body)), 'Category saved.')
    if (ok) setForm(EMPTY)
  }

  function remove(c) {
    if (window.confirm(`Delete category ${c.name}?`)) run(() => api.deleteCategory(c.categoryId), 'Category deleted.')
  }

  return (
    <Card>
      <h2 className="mb-2 font-semibold">Categories</h2>
      <ul className="mb-3 divide-y divide-slate-100 text-sm">
        {categories.map((c) => (
          <li key={c.categoryId} className="flex items-center gap-2 py-1">
            <span className="flex-1">{c.name} ({c.productCount}){c.requiresPrescription && ' · Rx'}</span>
            <Button variant="ghost" aria-label={`Edit ${c.name}`} onClick={() => setForm({ ...c, description: c.description ?? '' })}>Edit</Button>
            <Button variant="danger" aria-label={`Delete ${c.name}`} onClick={() => remove(c)}>Delete</Button>
          </li>
        ))}
      </ul>
      <form onSubmit={submit} className="space-y-2">
        <Field label="Category name" required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Field label="Description" maxLength={500} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.requiresPrescription} onChange={(e) => setForm({ ...form, requiresPrescription: e.target.checked })} />
          Requires prescription
        </label>
        <div className="flex gap-2">
          <Button type="submit">{form.categoryId ? 'Save category' : 'Add category'}</Button>
          {form.categoryId && <Button variant="ghost" onClick={() => setForm(EMPTY)}>Cancel</Button>}
        </div>
      </form>
    </Card>
  )
}
