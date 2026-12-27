import { CreatorsUgcLeftOut } from '@/pages/channel/tiktok/components/chapters/creators/creators-ugc-left-out'
import { CreatorsUgcTable } from '@/pages/channel/tiktok/components/chapters/creators/creators-ugc-table'
import {
  describeUgcFinding,
  UGC_NOT_SEARCHED,
} from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { FindingLine } from '@/pages/channel/tiktok/components/shared/finding-line'
import type { BrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'

export function CreatorsUgc({ brands }: { brands: BrandUgc[] }) {
  const finding = describeUgcFinding(brands)

  return (
    <ChapterPart
      id="criadores-ugc"
      title="UGC por marca"
      note="UGC: vídeo sobre a marca publicado por outra pessoa, pago ou não"
    >
      <FindingLine>
        {finding === UGC_NOT_SEARCHED ? (
          <span className="italic text-attention">{finding}</span>
        ) : (
          finding
        )}
      </FindingLine>
      {brands.length > 0 && <CreatorsUgcTable brands={brands} />}
      <CreatorsUgcLeftOut brands={brands} />
    </ChapterPart>
  )
}
