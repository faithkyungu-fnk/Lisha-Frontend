import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import Dialog from './Dialog'
import ShopToolbar from './ShopToolbar'
import SiteMenu from './SiteMenu'

// The test browser cannot open a <dialog>, so these two stand in for it.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close() {
    if (!this.open) return
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
})

describe('Dialog', () => {
  it('is named by its title and says when it closes', async () => {
    const onClose = vi.fn()
    render(
      <Dialog open title="Cancel this booking?" onClose={onClose}>
        <p>You can book again.</p>
      </Dialog>
    )
    screen.getByRole('dialog', { name: 'Cancel this booking?' })
    await userEvent.click(screen.getByText('You can book again.'))
    expect(onClose).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledOnce()
  })
})

describe('ShopToolbar', () => {
  it('opens the categories, and closes them after a choice', async () => {
    const onChoose = vi.fn()
    render(
      <ShopToolbar
        search=""
        onSearch={vi.fn()}
        categories={[{ id: 'all', name: 'All' }, { id: 'seeds', name: 'Seeds' }]}
        chosen="all"
        onChoose={onChoose}
      />
    )
    await userEvent.click(screen.getByRole('button', { name: /Category:.*All/ }))
    const dialog = screen.getByRole('dialog', { name: 'Choose a category' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Seeds' }))
    expect(onChoose).toHaveBeenCalledWith('seeds')
    expect(dialog).not.toHaveAttribute('open')
  })
})

describe('Dialog with a field', () => {
  it('is ready to type in when it opens', () => {
    render(
      <Dialog open title="Search the shop" onClose={() => {}}>
        <input aria-label="Search" />
      </Dialog>
    )
    expect(screen.getByRole('textbox', { name: 'Search' })).toHaveFocus()
  })
})

describe('SiteMenu', () => {
  it('opens, marks the page you are on, and closes when a link is pressed', async () => {
    render(
      <MemoryRouter initialEntries={['/shop']}>
        <SiteMenu links={[{ to: '/', label: 'Home' }, { to: '/shop', label: 'Shop' }]} />
      </MemoryRouter>
    )
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    const menu = screen.getByRole('dialog', { name: 'Menu' })
    expect(within(menu).getByRole('link', { name: 'Shop' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    await userEvent.click(within(menu).getByRole('link', { name: 'Home' }))
    expect(menu).not.toHaveAttribute('open')
  })
})

describe('MenuPanel', () => {
  it('opens with a press, and Escape closes it and goes back to its button', async () => {
    const help = {
      label: 'Help',
      pages: ['/faq'],
      groups: [{ links: [{ to: '/faq', label: 'FAQ' }] }],
    }
    render(
      <MemoryRouter initialEntries={['/faq']}>
        <SiteMenu links={[help]} phoneLinks={[]} />
      </MemoryRouter>
    )
    const button = screen.getByRole('button', { name: 'Help' })
    expect(button).toHaveClass('active')
    expect(screen.queryByRole('link', { name: 'FAQ' })).not.toBeInTheDocument()

    button.focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.tab()
    expect(screen.getByRole('link', { name: 'FAQ' })).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    expect(button).toHaveFocus()
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })
})
