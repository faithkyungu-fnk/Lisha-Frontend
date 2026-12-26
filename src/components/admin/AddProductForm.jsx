import { useState } from 'react'
import { createAdminProduct } from '../../services/adminService'

const FIELDS = [
  ['name', 'Product name', { required: true, maxLength: 150 }],
  ['sku', 'SKU', { required: true, maxLength: 50 }],
  ['pack_size', 'Pack size', { required: true, type: 'number', min: '0.001', step: '0.001' }],
  ['unit', 'Unit (kg, litre)', { required: true, maxLength: 20 }],
  ['selling_price', 'Price (KES)', { required: true, type: 'number', min: '0', step: '0.01' }],
  ['image_url', 'Image URL', { maxLength: 500 }],
]

export default function AddProductForm({ categories, onCreated, onCancel }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const { name, category_id, image_url, ...variant } = Object.fromEntries(new FormData(event.currentTarget))
    setSaving(true)
    setError('')
    try {
      await createAdminProduct({ name, category_id: Number(category_id), image_url: image_url || null, variants: [variant] })
      onCreated()
    } catch (submitError) {
      setError(submitError.message || 'Could not add the product.')
      setSaving(false)
    }
  }

  return (
    <form className="admin-category-form" onSubmit={handleSubmit} aria-label="Add product">
      {FIELDS.map(([field, label, props]) => (
        <label key={field}>{label}<input name={field} {...props} /></label>
      ))}
      <label>
        Category
        <select name="category_id" required>
          <option value="">Select a category</option>
          {categories.filter((c) => c.is_active).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <button type="submit" className="admin-primary-button" disabled={saving}>{saving ? 'Saving...' : 'Save product'}</button>
      <button type="button" className="admin-secondary-button" onClick={onCancel}>Cancel</button>
    </form>
  )
}
