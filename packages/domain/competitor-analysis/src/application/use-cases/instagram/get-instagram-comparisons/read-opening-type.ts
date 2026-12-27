import {
  InstagramOpeningType,
  type InstagramPost,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'

export function readOpeningType({ claudeReading }: InstagramPost): InstagramOpeningType | null {
  return (
    Object.values(InstagramOpeningType).find((type) => type === claudeReading.openingType) ?? null
  )
}
