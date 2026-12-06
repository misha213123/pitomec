export type DemoListing = {
  id: string
  title: string
  brand: string
  price: number
  size: string
  condition: string
  city: string
  shop: string
  palette: [string, string, string]
  garment: 'jacket' | 'sweater' | 'shirt'
}

export const demoListings: DemoListing[] = [
  {
    id: 'demo-detroit',
    title: 'Detroit work jacket',
    brand: 'Carhartt',
    price: 280,
    size: 'M',
    condition: 'Отличное',
    city: 'Минск',
    shop: 'archive.minsk',
    palette: ['#6c5845', '#b69b7a', '#25211d'],
    garment: 'jacket',
  },
  {
    id: 'demo-knit',
    title: 'Textured wool knit',
    brand: 'Vintage',
    price: 145,
    size: 'L',
    condition: 'Хорошее',
    city: 'Гродно',
    shop: 'slow.room',
    palette: ['#6d6a5e', '#c4bda9', '#24231f'],
    garment: 'sweater',
  },
  {
    id: 'demo-shirt',
    title: 'Boxy archive shirt',
    brand: 'No label',
    price: 95,
    size: 'S–M',
    condition: 'Отличное',
    city: 'Брест',
    shop: 'form.02',
    palette: ['#3d4a50', '#95a3a6', '#1d2426'],
    garment: 'shirt',
  },
]

