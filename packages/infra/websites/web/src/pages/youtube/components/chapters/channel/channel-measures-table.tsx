import type { ChannelChapter } from '@/api/models/youtube-research-chapters'
import { EvidenceTable } from '@/pages/youtube/components/study/evidence-table'

export function ChannelMeasuresTable({ measures }: { measures: ChannelChapter['measures'] }) {
  return (
    <EvidenceTable
      label="O que os estudos medem"
      columns={['Assunto', 'O que mediu', 'Amostra', 'Quem mediu', 'O que não prova']}
      rows={measures.map((measure) => ({
        id: measure.id,
        cells: [
          measure.topic,
          measure.finding,
          measure.sample ?? 'não informada',
          measure.measuredBy,
          <span className="text-attention">{measure.doesNotProve}</span>,
        ],
        evidences: [measure.evidence],
      }))}
    />
  )
}
