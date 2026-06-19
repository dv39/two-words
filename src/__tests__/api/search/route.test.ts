import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '@/app/api/search/route'
import { NextRequest } from 'next/server'

function createRequest(url: string): NextRequest {
  return new NextRequest(new URL(url, 'http://localhost:3000'))
}

describe('GET /api/search', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  it('returns 400 when query parameter is missing', async () => {
    const request = createRequest('/api/search')
    const responsePromise = GET(request)
    vi.advanceTimersByTime(2000)
    const response = await responsePromise
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body.error).toBe('Query parameter is required')
  })

  it('returns 400 when query has fewer than two words', async () => {
    const request = createRequest('/api/search?q=hello')
    const responsePromise = GET(request)
    vi.advanceTimersByTime(2000)
    const response = await responsePromise
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body.error).toBe('Exactly two words are required')
  })

  it('returns 400 when query has more than two words', async () => {
    const request = createRequest('/api/search?q=one+two+three')
    const responsePromise = GET(request)
    vi.advanceTimersByTime(2000)
    const response = await responsePromise
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body.error).toBe('Exactly two words are required')
  })

  it('returns 400 for empty query string', async () => {
    const request = createRequest('/api/search?q=')
    const responsePromise = GET(request)
    vi.advanceTimersByTime(2000)
    const response = await responsePromise

    expect(response.status).toBe(400)
  })

  it('returns results for a valid two-word query', async () => {
    const request = createRequest('/api/search?q=hello+world')
    const responsePromise = GET(request)
    vi.advanceTimersByTime(2000)
    const response = await responsePromise
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.query).toBe('hello world')
    expect(body.results).toHaveLength(5)
    expect(body.totalResults).toBe(5)
    expect(typeof body.searchTime).toBe('number')
  })

  it('returns results with correct structure', async () => {
    const request = createRequest('/api/search?q=eco+luxury')
    const responsePromise = GET(request)
    vi.advanceTimersByTime(2000)
    const response = await responsePromise
    const body = await response.json()

    const result = body.results[0]
    expect(result).toHaveProperty('id')
    expect(result).toHaveProperty('title')
    expect(result).toHaveProperty('url')
    expect(result).toHaveProperty('snippet')
    expect(result).toHaveProperty('relevance')
    expect(result).toHaveProperty('category')
  })

  it('includes query text in result titles and snippets', async () => {
    const request = createRequest('/api/search?q=machine+empathy')
    const responsePromise = GET(request)
    vi.advanceTimersByTime(2000)
    const response = await responsePromise
    const body = await response.json()

    for (const result of body.results) {
      expect(result.title).toContain('machine empathy')
      expect(result.snippet).toContain('machine empathy')
    }
  })

  it('returns results sorted by relevance (descending)', async () => {
    const request = createRequest('/api/search?q=urban+nostalgia')
    const responsePromise = GET(request)
    vi.advanceTimersByTime(2000)
    const response = await responsePromise
    const body = await response.json()

    const relevances = body.results.map((r: { relevance: number }) => r.relevance)
    for (let i = 1; i < relevances.length; i++) {
      expect(relevances[i]).toBeLessThanOrEqual(relevances[i - 1])
    }
  })

  it('returns searchTime within expected range', async () => {
    const request = createRequest('/api/search?q=fintech+trust')
    const responsePromise = GET(request)
    vi.advanceTimersByTime(2000)
    const response = await responsePromise
    const body = await response.json()

    expect(body.searchTime).toBeGreaterThanOrEqual(200)
    expect(body.searchTime).toBeLessThan(700)
  })

  it('handles extra whitespace in query by trimming', async () => {
    const request = createRequest('/api/search?q=++hello++world++')
    const responsePromise = GET(request)
    vi.advanceTimersByTime(2000)
    const response = await responsePromise
    const body = await response.json()

    // trim().split(/\s+/) normalizes whitespace, so "  hello  world  " → ["hello", "world"]
    expect(response.status).toBe(200)
    expect(body.results).toHaveLength(5)
  })
})
