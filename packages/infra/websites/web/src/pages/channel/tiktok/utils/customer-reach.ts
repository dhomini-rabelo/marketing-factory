import type { TiktokCustomerPoint } from '@/api/models/tiktok-round-data'

export function countBrandsInQuotes(point: TiktokCustomerPoint, brands: string[]): number {
  const products = point.quotes.map((quote) => quote.product.trim().toLowerCase()).filter(Boolean)
  const isQuoted = (brand: string) => products.some((product) => brand.startsWith(product))

  return new Set(brands.map((brand) => brand.toLowerCase()).filter(isQuoted)).size
}
