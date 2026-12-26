import type { AnalysisRecommendation } from '@/api/models/linkedin-analysis'
import { FindingMark } from '@/pages/channel/linkedin/components/analysis/finding-mark'

export function AnalysisRecommendationView({ recommendation }: { recommendation: AnalysisRecommendation }) {
  return (
    <div className="grid gap-2.5">
      {recommendation.intro && <p className="whitespace-pre-line text-[13.5px] text-ink-2">{recommendation.intro}</p>}
      <ol className="grid gap-2">
        {recommendation.items.map((item) => (
          <li key={item.title} data-recomendacao={item.kind} className="grid gap-1.5 rounded-3 bg-card p-3.5 shadow-1">
            <p className="flex flex-wrap items-center gap-2 text-[14px] font-bold">
              <FindingMark kind={item.kind} />
              {item.title}
            </p>
            {item.text && <p className="whitespace-pre-line text-[13px] leading-snug">{item.text}</p>}
            <p className="whitespace-pre-line text-[12px] text-ink-2">
              <b className="text-ink">Evidência:</b> {item.evidence}
            </p>
            {item.test && (
              <p className="whitespace-pre-line text-[12px] text-ink-2">
                <b className="text-ink">Como testar:</b> {item.test}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
