export function formatBrand(brand: string, competitorNames: string[]): string {
  if (competitorNames.includes(brand)) return brand
  return brand.charAt(0).toUpperCase() + brand.slice(1)
}
