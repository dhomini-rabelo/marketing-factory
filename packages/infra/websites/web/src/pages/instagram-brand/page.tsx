import { PageTitle } from '@/layout/components/common/page-title'
import { BackToResearchLink } from '@/pages/instagram-brand/components/back-to-research-link'
import { BrandSheetContent } from '@/pages/instagram-brand/components/brand-sheet-content'

export function InstagramBrandPage() {
  return (
    <div className="grid w-0 min-w-full grid-cols-1 content-start">
      <PageTitle channelName="Instagram" />
      <div className="grid grid-cols-1 content-start gap-5 px-9 pb-12 pt-4">
        <BackToResearchLink />
        <BrandSheetContent />
      </div>
    </div>
  )
}
