import { cn } from '@/layout/utils/styles'
import { XTableCard } from '@/pages/x/components/common/x-table-card'
import type { XCompetitor } from '@/api/models/x'
import { XPersonPostAbout, XPersonPostSource } from '@/api/models/x-competitor'
import { DataTable } from '@/layout/components/research/data-table'
import { XPeoplePart } from '@/pages/x/components/chapters/people/x-people-part'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { X_TABLE_CELL_LABEL_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { buildXPersonKey, rankXRepresentatives, X_ABOUT_LABELS } from '@/pages/x/utils/x-people'

type XPeopleAboutProps = {
  competitors: XCompetitor[]
}

const ABOUTS = Object.values(XPersonPostAbout)

export function XPeopleAbout({ competitors }: XPeopleAboutProps) {
  return (
    <XPeoplePart
      part="about"
      title="Como a pessoa trata a empresa"
      note="Contagem dos posts recentes lidos de cada pessoa"
    >
      {competitors.map((competitor) => (
        <div key={competitor.name} className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
          <h4 className="font-bold">{competitor.name}</h4>
          <XTableCard>
            <DataTable
              label={`Assunto dos posts em ${competitor.name}`}
              columns={['Pessoa', ...ABOUTS.map((about) => X_ABOUT_LABELS[about])]}
              isStackedOnMobile
            >
              {rankXRepresentatives(competitor.representatives).map((person) => {
                const isClassified = person.posts.some(
                  (post) => post.source === XPersonPostSource.RECENT && post.about !== null,
                )
  
                return (
                  <tr
                    key={person.handle}
                    className="border-t border-line align-top max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-3 max-sm:gap-y-1 max-sm:py-2 max-sm:[overflow-wrap:anywhere]"
                  >
                    <th scope="row" className="py-2 pr-2 max-sm:col-span-2 max-sm:p-0">
                      {person.name}
                    </th>
                    {!isClassified && (
                      <td
                        colSpan={ABOUTS.length}
                        className="py-2 text-ink-3 max-sm:col-span-2 max-sm:p-0"
                      >
                        sem posts recentes classificados
                      </td>
                    )}
                    {isClassified &&
                      ABOUTS.map((about) => (
                        <td key={about} className="py-2 pr-2 max-sm:p-0">
                          <span className={cn(X_TABLE_CELL_LABEL_CLASS_NAME, 'sm:hidden')}>
                            {X_ABOUT_LABELS[about]}:{' '}
                          </span>
                          <XIndicatorValue
                            indicatorKey={buildXPersonKey(
                              competitor.name,
                              person.handle,
                              `about/${about}`,
                            )}
                          />
                        </td>
                      ))}
                  </tr>
                )
              })}
            </DataTable>
          </XTableCard>
        </div>
      ))}
    </XPeoplePart>
  )
}
