import type { TiktokRoundData } from '@/api/models/tiktok-round-data'
import { ContentUnconfirmedNote } from '@/pages/channel/tiktok/components/chapters/content/content-unconfirmed-note'
import { FormatsCounts } from '@/pages/channel/tiktok/components/chapters/content/formats-counts'
import { FormatsRoundAds } from '@/pages/channel/tiktok/components/chapters/content/formats-round-ads'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { ExampleLine } from '@/pages/channel/tiktok/components/shared/example-line'
import { listAnnotatedItems } from '@/pages/channel/tiktok/utils/annotated-items'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { MARKETS } from '@/pages/channel/tiktok/utils/markets'

export function FormatsSection({ data }: { data: TiktokRoundData }) {
  const studiesPlace =
    readTiktokPages(data) === null ? 'publicados acima' : 'publicados, no fim do capítulo,'
  const evidences = MARKETS.flatMap((market) => listAnnotatedItems(data, market)).map((item) => item.evidence)

  return (
    <ChapterPart id="formatos" title="Formatos e resultado" note="formatos vistos e o que se sabe sobre o resultado">
      <ExampleLine evidences={evidences}>
        formatos, contagens, curtidas e cliques inventados, para mostrar o formato da tela.
      </ExampleLine>
      <FormatsCounts data={data} />
      <ContentUnconfirmedNote />
      <p className="rounded-2 border-l-4 border-attention bg-card px-3 py-2 text-[13px] font-semibold shadow-1">
        Nem a leitura abaixo nem os estudos {studiesPlace} provam qual formato é melhor para o seu produto. Elas medem
        coisas diferentes e não se somam.
      </p>
      <FormatsRoundAds data={data} />
    </ChapterPart>
  )
}
