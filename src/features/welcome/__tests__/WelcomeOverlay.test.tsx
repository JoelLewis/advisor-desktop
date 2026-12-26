import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import { renderWithProviders } from '@/test/render'
import { WelcomeOverlay } from '../WelcomeOverlay'

const STORAGE_KEY = 'advisor-desktop-welcomed'

describe('WelcomeOverlay', () => {
  // Stands in for AppShell's global shortcut listener (bubble phase on window).
  const globalShortcut = vi.fn()

  beforeEach(() => {
    localStorage.clear()
    globalShortcut.mockClear()
    window.addEventListener('keydown', globalShortcut)
  })

  afterEach(() => {
    window.removeEventListener('keydown', globalShortcut)
  })

  it('shows on a first visit and not once welcomed', () => {
    const first = renderWithProviders(<WelcomeOverlay />)
    expect(screen.getByRole('dialog', { name: 'Welcome to Advisor Desktop' })).toBeInTheDocument()
    first.unmount()

    localStorage.setItem(STORAGE_KEY, 'true')
    renderWithProviders(<WelcomeOverlay />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('holds back global shortcuts while it is open', () => {
    renderWithProviders(<WelcomeOverlay />)

    fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true })
    fireEvent.keyDown(document.body, { key: 'j', metaKey: true })
    fireEvent.keyDown(document.body, { key: '2', altKey: true })

    expect(globalShortcut).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('lets plain keys through, so Tab and Enter still work', () => {
    renderWithProviders(<WelcomeOverlay />)
    fireEvent.keyDown(document.body, { key: 'Tab' })
    expect(globalShortcut).toHaveBeenCalledTimes(1)
  })

  it('dismisses on Escape and remembers it', () => {
    const onDismiss = vi.fn()
    renderWithProviders(<WelcomeOverlay onDismiss={onDismiss} />)

    fireEvent.keyDown(document.body, { key: 'Escape' })

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem(STORAGE_KEY)).toBe('true')
  })

  it('stops intercepting keys once dismissed', () => {
    renderWithProviders(<WelcomeOverlay />)
    fireEvent.click(screen.getByRole('button', { name: /dive in/i }))

    fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true })
    expect(globalShortcut).toHaveBeenCalledTimes(1)
  })
})
