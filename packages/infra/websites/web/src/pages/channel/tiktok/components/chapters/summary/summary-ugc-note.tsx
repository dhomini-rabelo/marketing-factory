import type { BrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'

export function SummaryUgcNote({ ugc }: { ugc: BrandUgc[] }) {
  if (ugc.every((entry) => entry.searches.length === 0)) return null

  return (
    <p className="text-[12.5px] text-ink-2">
      <b className="text-ink">Vídeos de terceiros</b> são os publicados por outras pessoas sobre a
      marca, achados nas buscas salvas. O número soma Brasil, exterior e país não confirmado, que
      aparecem separados em Criadores.
    </p>
  )
}
