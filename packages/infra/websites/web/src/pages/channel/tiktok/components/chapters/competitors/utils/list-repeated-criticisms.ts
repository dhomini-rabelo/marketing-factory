import type { TiktokCriticism } from '@/api/models/tiktok-round-data'
import { isSameBrand } from '@/pages/channel/tiktok/components/chapters/competitors/utils/brands'

const MINIMUM_BRANDS = 3

export function listRepeatedCriticisms(criticisms: TiktokCriticism[]): TiktokCriticism[] {
  return criticisms
    .map((entry) => ({
      ...entry,
      brands: entry.brands.filter(
        (name, index) => entry.brands.findIndex((other) => isSameBrand(other, name)) === index,
      ),
    }))
    .filter(({ brands }) => brands.length >= MINIMUM_BRANDS)
}
