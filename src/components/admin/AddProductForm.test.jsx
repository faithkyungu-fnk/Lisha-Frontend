import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import AddProductForm from './AddProductForm'
import { createAdminProduct } from '../../services/adminService'

vi.mock('../../services/adminService', () => ({ createAdminProduct: vi.fn() }))

it('sends the payload the API expects', async () => {
  const onCreated = vi.fn()
  render(<AddProductForm categories={[{ id: 3, name: 'Feeds', is_active: true }]} onCreated={onCreated} />)
  const fill = (label, value) => userEvent.type(screen.getByLabelText(label), value)
  await fill('Product name', 'Layers Mash')
  await fill('SKU', 'LM-70')
  await fill('Pack size', '70')
  await fill('Unit (kg, litre)', 'kg')
  await fill('Price (KES)', '3200')
  await userEvent.selectOptions(screen.getByLabelText('Category'), '3')
  await userEvent.click(screen.getByRole('button', { name: 'Save product' }))

  expect(createAdminProduct).toHaveBeenCalledWith({
    name: 'Layers Mash', category_id: 3, image_url: null,
    variants: [{ sku: 'LM-70', pack_size: '70', unit: 'kg', selling_price: '3200' }],
  })
  expect(onCreated).toHaveBeenCalled()
})
