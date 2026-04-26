import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App error demo buttons', () => {
  it('renders buttons for common error-code demonstrations', () => {
    render(<App />)

    expect(screen.getByRole('button', { name: /simulate 401/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /token expired/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /user not found/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /user disabled/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /forbidden/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /validation error/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /rate limited/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /service unavailable/i })).toBeInTheDocument()
  })
})
