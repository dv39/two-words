import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import SearchResults from '@/app/search/page'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('q=hello+world'),
}))

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string; [key: string]: unknown }) => (
    <a href={href} {...props}>{children}</a>
  ),
}))

describe('Search results page', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  it('renders the loading state initially', () => {
    render(<SearchResults />)
    expect(screen.getByText(/Searching for connections between/)).toBeInTheDocument()
  })

  it('shows the query words in the loading message', () => {
    render(<SearchResults />)
    expect(screen.getByText(/Searching for connections between/)).toBeInTheDocument()
    const loadingMsg = screen.getByText(/Searching for connections between/)
    expect(loadingMsg.textContent).toContain('hello')
    expect(loadingMsg.textContent).toContain('world')
  })

  it('renders search results after loading', async () => {
    vi.useRealTimers()
    render(<SearchResults />)

    await waitFor(() => {
      expect(screen.getByText('Search Results')).toBeInTheDocument()
    }, { timeout: 3000 })

    await waitFor(() => {
      expect(screen.getByText('hello world - Exploring the Connection')).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  it('renders all 5 mock results', async () => {
    vi.useRealTimers()
    render(<SearchResults />)

    await waitFor(() => {
      expect(screen.getByText('hello world - Exploring the Connection')).toBeInTheDocument()
      expect(screen.getByText('hello world in Contemporary Context')).toBeInTheDocument()
      expect(screen.getByText('hello world - A New Perspective')).toBeInTheDocument()
      expect(screen.getByText('hello world Applications and Use Cases')).toBeInTheDocument()
      expect(screen.getByText('hello world - Future Implications')).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  it('shows result categories', async () => {
    vi.useRealTimers()
    render(<SearchResults />)

    await waitFor(() => {
      expect(screen.getByText('Analysis')).toBeInTheDocument()
      expect(screen.getByText('Trend')).toBeInTheDocument()
      expect(screen.getByText('Innovation')).toBeInTheDocument()
      expect(screen.getByText('Applications')).toBeInTheDocument()
      expect(screen.getByText('Future')).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  it('shows relevance percentages', async () => {
    vi.useRealTimers()
    render(<SearchResults />)

    await waitFor(() => {
      expect(screen.getByText('95% match')).toBeInTheDocument()
      expect(screen.getByText('88% match')).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  it('renders back link to home', () => {
    render(<SearchResults />)
    const backLink = screen.getByText(/Back to Two Words/)
    expect(backLink).toBeInTheDocument()
    expect(backLink.closest('a')).toHaveAttribute('href', '/')
  })

  it('renders related searches after results load', async () => {
    vi.useRealTimers()
    render(<SearchResults />)

    await waitFor(() => {
      expect(screen.getByText('Related Two-Word Searches')).toBeInTheDocument()
    }, { timeout: 3000 })

    expect(screen.getByText('hello innovation')).toBeInTheDocument()
    expect(screen.getByText('world future')).toBeInTheDocument()
  })

  it('shows result count and search time after loading', async () => {
    vi.useRealTimers()
    render(<SearchResults />)

    await waitFor(() => {
      expect(screen.getByText(/Found 5 results in/)).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  it('renders the query badge', () => {
    render(<SearchResults />)
    expect(screen.getByText('hello world')).toBeInTheDocument()
  })
})

describe('Search results page with empty query', () => {
  beforeEach(() => {
    vi.doMock('next/navigation', () => ({
      useSearchParams: () => new URLSearchParams(''),
    }))
  })

  it('renders without crashing when no query', () => {
    render(<SearchResults />)
    expect(screen.getByText('Search Results')).toBeInTheDocument()
  })
})
