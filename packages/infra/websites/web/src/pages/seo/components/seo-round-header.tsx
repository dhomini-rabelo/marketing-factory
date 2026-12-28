import type { SeoRound } from '@/api/models/seo'
import { SeoRoundInfo } from '@/pages/seo/components/seo-round-info'
import { SeoRoundPicker } from '@/pages/seo/components/seo-round-picker'

type SeoRoundHeaderProps = {
  round: SeoRound
}

export function SeoRoundHeader({ round }: SeoRoundHeaderProps) {
  return (
    <div data-secao="barra" className="mt-2.5 flex items-center gap-3.5 max-md:flex-col max-md:items-start">
      <SeoRoundPicker />
      <SeoRoundInfo round={round} />
    </div>
  )
}
