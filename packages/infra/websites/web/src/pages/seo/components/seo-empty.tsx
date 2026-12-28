import { SeoStartNotice } from '@/pages/seo/components/seo-start/seo-start-notice'
import { buildEmptyResearchText } from '@/layout/utils/research/build-empty-research-text'

export function SeoEmpty() {
  return <SeoStartNotice text={buildEmptyResearchText('de SEO')} />
}
