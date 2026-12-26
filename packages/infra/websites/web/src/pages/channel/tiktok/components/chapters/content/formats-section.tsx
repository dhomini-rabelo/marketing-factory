import type { TiktokRoundData } from '@/api/models/tiktok-round-data'
import { FormatsCounts } from '@/pages/channel/tiktok/components/chapters/content/formats-counts'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { ExampleLine } from '@/pages/channel/tiktok/components/shared/example-line'
import { listAnnotatedItems } from '@/pages/channel/tiktok/utils/annotated-items'
import { MARKETS } from '@/pages/channel/tiktok/utils/markets'

export function FormatsSection({ data }: { data: TiktokRoundData }) {
  const evidences = MARKETS.flatMap((market) => listAnnotatedItems(data, market)).map((item) => item.evidence)

  return (
    <ChapterPart id="formatos" title="Formatos e resultado" note="formatos vistos e o que se sabe sobre o resultado">
      <ExampleLine evidences={evidences}>
        formatos, contagens, curtidas e cliques inventados, para mostrar o formato da tela.
      </ExampleLine>
      <FormatsCounts data={data} />
    </ChapterPart>
  )
}
