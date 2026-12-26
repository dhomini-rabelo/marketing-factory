import { CARD_CLASS } from '@/pages/reddit/components/blocks/card-class-names'
import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import type { Coverage } from '@/pages/reddit/utils/research-view'
import { cn } from '@/layout/utils/styles'

type CoverageSummaryProps = {
  coverage: Coverage
}

export function CoverageSummary({ coverage }: CoverageSummaryProps) {
  return (
    <div className={cn(CARD_CLASS, 'grid grid-cols-1 gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]')}>
      <div className="grid content-start gap-1.5">
        <p className="text-sm">
          <b className="mr-1.5 font-brand text-[28px] font-extrabold">{coverage.total}</b>
          perguntas sem resposta
        </p>
        {coverage.openParts.map((openPart) => (
          <p key={openPart.partId} className="flex justify-between gap-2 border-t border-line pt-1 text-[12.5px]">
            <a href={`#aberto-${openPart.partId}`} className="text-brand hover:underline">
              {openPart.partName}
            </a>
            <b>{openPart.count}</b>
          </p>
        ))}
      </div>
      <div className="grid content-start gap-1.5 text-[12.5px]">
        <h3 className="text-sm font-bold">Não coletado nas contagens</h3>
        {coverage.missing.length === 0 && <p>nenhuma lacuna marcada nas contagens</p>}
        {coverage.missing.map((item, index) => (
          <p key={index}>
            <b>
              <a href={`#${item.partId}`} className="text-brand hover:underline">
                {item.partName}
              </a>
              {item.groupTitle && (
                <>
                  , <RichTextContent content={item.groupTitle} />
                </>
              )}
              {item.sideLabel && `, ${item.sideLabel}`}:
            </b>{' '}
            <span className="text-attention italic">
              <RichTextContent content={item.text} />
            </span>
          </p>
        ))}
      </div>
    </div>
  )
}
