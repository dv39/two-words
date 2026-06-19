import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Home from '@/app/page'

// Mock window.location
const mockLocationAssign = vi.fn()
Object.defineProperty(window, 'location', {
  value: { href: '', assign: mockLocationAssign },
  writable: true,
})

describe('Home page', () => {
  it('renders the main heading', () => {
    render(<Home />)
    expect(screen.getByRole('heading', { level: 1, name: 'Two Words' })).toBeInTheDocument()
  })

  it('renders the search input', () => {
    render(<Home />)
    expect(screen.getByPlaceholderText('Enter exactly two words...')).toBeInTheDocument()
  })

  it('renders the search button', () => {
    render(<Home />)
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument()
  })

  it('shows word count badge starting at 0/2', () => {
    render(<Home />)
    expect(screen.getByText('0/2')).toBeInTheDocument()
  })

  it('updates word count as user types', async () => {
    const user = userEvent.setup()
    render(<Home />)
    const input = screen.getByPlaceholderText('Enter exactly two words...')

    await user.type(input, 'hello')
    await waitFor(() => {
      expect(screen.getByText('1/2')).toBeInTheDocument()
    })

    await user.type(input, ' world')
    await waitFor(() => {
      expect(screen.getByText('2/2')).toBeInTheDocument()
    })
  })

  it('disables search button when word count is not 2', () => {
    render(<Home />)
    const button = screen.getByRole('button', { name: 'Search' })
    expect(button).toBeDisabled()
  })

  it('enables search button when exactly two words are entered', async () => {
    const user = userEvent.setup()
    render(<Home />)
    const input = screen.getByPlaceholderText('Enter exactly two words...')

    await user.type(input, 'hello world')
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Search' })).toBeEnabled()
    })
  })

  it('disables search button when more than two words are entered', async () => {
    const user = userEvent.setup()
    render(<Home />)
    const input = screen.getByPlaceholderText('Enter exactly two words...')

    await user.type(input, 'one two three')
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled()
    })
  })

  it('navigates to search page on valid search', async () => {
    const user = userEvent.setup()
    render(<Home />)
    const input = screen.getByPlaceholderText('Enter exactly two words...')

    await user.type(input, 'hello world')
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Search' })).toBeEnabled()
    })

    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect(window.location.href).toBe('/search?q=hello%20world')
  })

  it('renders example searches', () => {
    render(<Home />)
    expect(screen.getByText('decentralized education')).toBeInTheDocument()
    expect(screen.getByText('eco luxury')).toBeInTheDocument()
    expect(screen.getByText('brutalist nature')).toBeInTheDocument()
    expect(screen.getByText('machine empathy')).toBeInTheDocument()
    expect(screen.getByText('urban nostalgia')).toBeInTheDocument()
    expect(screen.getByText('fintech trust')).toBeInTheDocument()
  })

  it('clicking example search fills the input', async () => {
    const user = userEvent.setup()
    render(<Home />)

    await user.click(screen.getByText('eco luxury'))
    const input = screen.getByPlaceholderText('Enter exactly two words...') as HTMLInputElement
    expect(input.value).toBe('eco luxury')
  })

  it('renders the subtitle text', () => {
    render(<Home />)
    expect(screen.getByText(/Enter exactly two words to explore connections/)).toBeInTheDocument()
  })

  it('renders the Example Searches section heading', () => {
    render(<Home />)
    expect(screen.getByText('Example Searches')).toBeInTheDocument()
  })

  it('does not show search history initially', () => {
    render(<Home />)
    expect(screen.queryByText('Recent Searches')).not.toBeInTheDocument()
  })
})
