import type { AnalysisBase as AnalysisBaseData } from '@/api/models/linkedin-analysis'
import { AnalysisTable } from '@/pages/channel/linkedin/components/analysis/analysis-table'

export function AnalysisBase({ base }: { base: AnalysisBaseData }) {
  return (
    <div className="grid gap-2.5">
      {base.files.length > 0 && (
        <AnalysisTable
          caption="Arquivos lidos"
          columns={['Arquivo', 'Uso']}
          rows={base.files.map((file) => [file.name, file.use])}
        />
      )}
      {base.samples.map((sample) => (
        <AnalysisTable
          key={sample.competitor}
          caption={`Amostra de ${sample.competitor}`}
          columns={['Item', 'Valor']}
          rows={sample.rows.map((row) => [row.label, row.value])}
        />
      ))}
    </div>
  )
}
