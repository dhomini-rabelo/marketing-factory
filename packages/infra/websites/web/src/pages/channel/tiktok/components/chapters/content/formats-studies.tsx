import type { TiktokStudy } from '@/api/models/tiktok-round-data'
import { FormatsStudyRow } from '@/pages/channel/tiktok/components/chapters/content/formats-study-row'
import { DataTable } from '@/pages/channel/tiktok/components/data-table'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const COLUMNS = [
  { label: 'O que mediu', width: 220 },
  { label: 'Números' },
  { label: 'Amostra, país e data', width: 230 },
  { label: 'Fonte', width: 180 },
  { label: 'Vende algo ligado?', width: 120 },
]

const BRAZIL_NAME = /\bbrasil\b/i
const NO_BRAZIL_DATA = 'sem dado para o Brasil'

export function FormatsStudies({ studies, warnings }: { studies: TiktokStudy[]; warnings: string[] }) {
  const { round } = useTiktokRound()
  const isBrazilCovered = studies.some((study) => BRAZIL_NAME.test(study.country))
  const isAlreadyWarned = warnings.some((warning) => warning.toLowerCase().includes(NO_BRAZIL_DATA.toLowerCase()))
  const shownWarnings = isBrazilCovered || isAlreadyWarned ? warnings : [...warnings, NO_BRAZIL_DATA]

  return (
    <ChapterPart id="conteudo-estudos" title="Formatos: o que estudos publicados mediram" note="o mercado em geral, não a categoria do seu produto">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1">
        <ul className="flex flex-wrap gap-2">
          {shownWarnings.map((warning, index) => (
            <li key={`${warning}-${index}`} className="rounded-1 border border-dashed border-attention px-2 py-1 text-[12px] font-semibold text-attention">
              {warning}
            </li>
          ))}
        </ul>
        <DataTable label="Estudos publicados" columns={COLUMNS}>
          {studies.map((study, index) => (
            <FormatsStudyRow key={`${study.url}-${index}`} study={study} />
          ))}
        </DataTable>
        {studies.length === 0 && <p className="text-[12.5px] font-semibold text-attention">{describeWebAbsence(round)}</p>}
      </div>
    </ChapterPart>
  )
}
