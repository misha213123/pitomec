import { describe, expect, it } from 'vitest'
import { demoListings } from './demoListings'

describe('demo listings', () => {
  it('stay clearly synthetic and have stable unique ids', () => {
    expect(demoListings.length).toBeGreaterThan(0)
    expect(new Set(demoListings.map((listing) => listing.id)).size).toBe(demoListings.length)
    expect(demoListings.every((listing) => listing.id.startsWith('demo-'))).toBe(true)
    expect(demoListings.every((listing) => listing.price > 0 && listing.city.length > 0)).toBe(true)
  })
})

