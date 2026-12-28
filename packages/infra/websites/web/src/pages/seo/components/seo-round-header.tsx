import type { SeoRound } from '@/api/models/seo'
import { SeoRoundInfo } from '@/pages/seo/components/seo-round-info'
import { SeoRoundPicker } from '@/pages/seo/components/seo-round-picker'

type SeoRoundHeaderProps = {
  round: SeoRound
}

export function SeoRoundHeader({ round }: SeoRoundHeaderProps) {
  return (
    <div data-secao="barra" className="mt-2.5 flex min-w-0 items-center gap-3.5 max-xl:flex-col max-xl:items-start">
      <SeoRoundPicker />
      <SeoRoundInfo round={round} />
    </div>
  )
}
