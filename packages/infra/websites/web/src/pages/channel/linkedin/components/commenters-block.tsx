import type { PeopleData } from '@/api/models/linkedin-competitor'
import { SeniorityBars } from '@/pages/channel/linkedin/components/seniority-bars'
import { StateMessage } from '@/pages/channel/linkedin/components/state-message'
import { formatShare, hasCommentersSample, isSmallSample, rankRoles, totalsBySeniority } from '@/pages/channel/linkedin/utils/calculos-pessoas'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'

type CommentersBlockProps = {
  people: PeopleData
}

export function CommentersBlock({ people }: CommentersBlockProps) {
  const isSmall = isSmallSample(people)
  const ranking = rankRoles(people)
  const maxComments = Math.max(...ranking.map((item) => item.comments), 1)
  const unknownTotal = people.commenters?.unknownRole ?? 0

  return (
    <OverviewSection
      position={7}
      title="Cargos que mais comentam"
      note={`${people.sample.commentsRead} comentários em ${people.sample.postsRead} posts, sem nome nem texto de quem comentou`}
    >
      {!hasCommentersSample(people) ? (
        <StateMessage state="nao-aparece" tone="neutral">
          não aparece: os comentários não puderam ser lidos
        </StateMessage>
      ) : (
        <>
          {isSmall && (
            <StateMessage state="amostra-pequena" tone="attention">
              {`amostra pequena (${people.sample.commentsRead} comentários): o ranking mostra só a contagem, sem percentual`}
            </StateMessage>
          )}
          <div className="grid grid-cols-[2fr_1fr] gap-3 px-5 pb-5 pt-1">
            <ol className="grid content-start gap-2 rounded-2 border border-line p-3.5">
              {ranking.map((item) => (
                <li key={item.role} data-cargo={item.role} className="grid grid-cols-[190px_1fr_88px] items-center gap-3 text-[13px]">
                  <span className="min-w-0 truncate font-semibold">{item.role}</span>
                  <div className="h-2 overflow-hidden rounded-1 bg-line">
                    <i className="block h-full rounded-1 bg-brand" style={{ width: `${(item.comments / maxComments) * 100}%` }} />
                  </div>
                  <span className="text-right tabular-nums">
                    <b>{item.comments}</b>
                    {!isSmall && <small className="ml-1 text-ink-3">{formatShare(item.share)}</small>}
                  </span>
                </li>
              ))}
              {unknownTotal > 0 && (
                <li data-cargo="nao-aparece" className="grid grid-cols-[190px_1fr_88px] items-center gap-3 text-[13px] italic text-ink-3">
                  <span>cargo não aparece</span>
                  <span />
                  <span className="text-right tabular-nums">
                    <b>{unknownTotal}</b>
                    {!isSmall && <small className="ml-1">{formatShare(unknownTotal / people.sample.commentsRead)}</small>}
                  </span>
                </li>
              )}
            </ol>
            <SeniorityBars totals={totalsBySeniority(people)} isSmall={isSmall} />
          </div>
        </>
      )}
    </OverviewSection>
  )
}
