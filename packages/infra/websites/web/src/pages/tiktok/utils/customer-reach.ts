import type { TiktokCustomerPoint } from '@/api/models/tiktok-round-data'

const toComparableName = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')

export function countBrandsInQuotes(point: TiktokCustomerPoint, brands: string[]): number {
  const products = point.quotes.map((quote) => toComparableName(quote.product)).filter(Boolean)
  const isQuoted = (brand: string) =>
    products.some((product) => brand.startsWith(product) || product.startsWith(brand))

  return new Set(brands.map(toComparableName).filter(Boolean).filter(isQuoted)).size
}
