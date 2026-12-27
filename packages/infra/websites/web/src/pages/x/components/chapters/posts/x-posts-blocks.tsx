import { cn } from '@/layout/utils/styles'
import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import type { ReactNode } from 'react'
import { type XCompetitor, XStageStatus } from '@/api/models/x'
import { XProfileStatus } from '@/api/models/x-competitor'
import { XCompanyGroup } from '@/pages/x/components/chapters/x-company-group'
import { XAccountReplies } from '@/pages/x/components/chapters/posts/x-account-replies'
import { XDestinationTable } from '@/pages/x/components/chapters/posts/x-destination-table'
import { XPostsPart } from '@/pages/x/components/chapters/posts/x-posts-part'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XAudienceSection } from '@/pages/x/components/competitor/audience/x-audience-section'
import { XPerformanceSection } from '@/pages/x/components/competitor/performance/x-performance-section'
import { XYearQuarters } from '@/pages/x/components/competitor/performance/x-year-quarters'
import { XPositioningSection } from '@/pages/x/components/competitor/positioning/x-positioning-section'
import { XPostsSection } from '@/pages/x/components/competitor/posts/x-posts-section'
import { describeXStoppedAccount } from '@/pages/x/utils/x-stopped-account'

type XPostsBlocksProps = {
  competitors: XCompetitor[]
  promiseGap?: string | null
  yieldsAcrossCompanies?: ReactNode
  repliesAcrossCompanies?: ReactNode
}

const NOT_FOUND_TEXT = 'Não achamos conta oficial no X.'
const UNAVAILABLE_TEXT = 'Conta indisponível'

export function XPostsBlocks({
  competitors,
  promiseGap,
  yieldsAcrossCompanies,
  repliesAcrossCompanies,
}: XPostsBlocksProps) {
  const withAccount = competitors.filter(
    (competitor) => competitor.profile.status === XProfileStatus.FOUND,
  )
  const yielding = withAccount.filter((competitor) => !describeXStoppedAccount(competitor))
  const isYieldShown = withAccount.length === 0 || yielding.length > 0
  const hasManyCompanies = competitors.length > 1

  if (competitors.length === 0) {
    return (
      <>
        <XPartState
          what="o que as contas oficiais publicam"
          stage={XStageStatus.NOT_STARTED}
          hasData={false}
        >
          {null}
        </XPartState>
        {yieldsAcrossCompanies}
        {repliesAcrossCompanies}
      </>
    )
  }

  return (
    <>
      <XPostsPart part="promises" title="O que prometem">
        {promiseGap && (
          <p className={cn(X_EMPTY_CARD_CLASS_NAME, 'font-semibold text-ink')}>{promiseGap}</p>
        )}
        {competitors.map((competitor) => (
          <XCompanyGroup
            key={competitor.name}
            name={competitor.name}
            showsName={hasManyCompanies}
          >
            {competitor.profile.status === XProfileStatus.FOUND ? (
              <XPositioningSection competitor={competitor} />
            ) : (
              <p className={X_EMPTY_CARD_CLASS_NAME}>
                {competitor.profile.status === XProfileStatus.NOT_FOUND
                  ? NOT_FOUND_TEXT
                  : UNAVAILABLE_TEXT}
              </p>
            )}
          </XCompanyGroup>
        ))}
      </XPostsPart>
      {withAccount.length > 0 && (
        <XPostsPart part="rhythm" title="Ritmo no ano">
          {withAccount.map((competitor) => {
            const stopped = describeXStoppedAccount(competitor)

            return (
              <XCompanyGroup
                key={competitor.name}
                name={competitor.name}
                showsName={hasManyCompanies}
              >
                <XYearQuarters competitor={competitor} stoppedNote={stopped} />
              </XCompanyGroup>
            )
          })}
        </XPostsPart>
      )}
      {isYieldShown && (
        <XPostsPart part="yield" title="O que rende">
          {yieldsAcrossCompanies}
          {yielding.map((competitor) => (
            <XCompanyGroup
              key={competitor.name}
              name={competitor.name}
              showsName={hasManyCompanies}
            >
              <XPerformanceSection competitor={competitor} hasYear={false} />
            </XCompanyGroup>
          ))}
        </XPostsPart>
      )}
      {withAccount.length > 0 && (
        <XPostsPart part="inside" title="Melhores posts por dentro">
          {withAccount.map((competitor) => (
            <XCompanyGroup
              key={competitor.name}
              name={competitor.name}
              showsName={hasManyCompanies}
            >
              <XPostsSection competitor={competitor} isCompact={hasManyCompanies} />
            </XCompanyGroup>
          ))}
        </XPostsPart>
      )}
      <XPostsPart part="replies" title="O que o público respondeu" note="Só respostas">
        {repliesAcrossCompanies}
        {withAccount.map((competitor) => (
          <XCompanyGroup
            key={competitor.name}
            name={competitor.name}
            showsName={hasManyCompanies}
          >
            <XAudienceSection competitor={competitor} />
          </XCompanyGroup>
        ))}
      </XPostsPart>
      {withAccount.length > 0 && (
        <>
          <XPostsPart part="destinations" title="Para onde mandam">
            {withAccount.map((competitor) => (
              <XCompanyGroup
                key={competitor.name}
                name={competitor.name}
                showsName={hasManyCompanies}
              >
                <XDestinationTable competitor={competitor} />
              </XCompanyGroup>
            ))}
          </XPostsPart>
          <XPostsPart part="account-replies" title="Respostas da conta">
            {withAccount.map((competitor) => (
              <XCompanyGroup
                key={competitor.name}
                name={competitor.name}
                showsName={hasManyCompanies}
              >
                <XAccountReplies competitor={competitor} />
              </XCompanyGroup>
            ))}
          </XPostsPart>
        </>
      )}
    </>
  )
}
