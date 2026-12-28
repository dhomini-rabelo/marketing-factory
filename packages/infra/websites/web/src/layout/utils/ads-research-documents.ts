export const ADS_COLLECTION_SLUG = 'anuncios-coleta'
export const ADS_COLLECTION_RATIONALE_PREFIX = 'Pela coleta de Anúncios:'

const ADS_COLLECTION_SLUG_PATTERN = new RegExp(`^${ADS_COLLECTION_SLUG}(-\\d+)?$`)

export function isAdsCollectionDocument(slug: string): boolean {
  return ADS_COLLECTION_SLUG_PATTERN.test(slug)
}
