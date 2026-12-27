import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import type { XCompetitor } from '@/api/models/x'
import { XProfileStatus } from '@/api/models/x-competitor'
import { XPeopleAbout } from '@/pages/x/components/chapters/people/x-people-about'
import { XPeopleAccounts } from '@/pages/x/components/chapters/people/x-people-accounts'
import { XPeopleCards } from '@/pages/x/components/chapters/people/x-people-cards'
import { XPeoplePosts } from '@/pages/x/components/chapters/people/x-people-posts'
import { XPeopleSearches } from '@/pages/x/components/chapters/people/x-people-searches'
import { XPeopleStatus } from '@/pages/x/components/chapters/people/x-people-status'
import { XPeopleThemes } from '@/pages/x/components/chapters/people/x-people-themes'
import { XCompanyGroup } from '@/pages/x/components/chapters/x-company-group'
import { hasXPeople, isXPeopleCounted } from '@/pages/x/utils/x-people'

type XPeopleBlocksProps = {
  competitors: XCompetitor[]
}

export function XPeopleBlocks({ competitors }: XPeopleBlocksProps) {
  const listed = competitors.filter(
    (competitor) =>
      competitor.profile.status === XProfileStatus.FOUND || hasXPeople(competitor),
  )
  const withPeople = listed.filter(hasXPeople)
  const read = listed.filter(isXPeopleCounted)
  const hasManyCompanies = competitors.length > 1

  if (listed.length === 0) {
    return (
      <p className={X_EMPTY_CARD_CLASS_NAME}>
        A procura por pessoas ainda não começou. Vai mostrar quem fala por cada empresa.
      </p>
    )
  }

  if (withPeople.length === 0) {
    return listed.map((competitor) => (
      <XCompanyGroup key={competitor.name} name={competitor.name}>
        <XPeopleStatus competitor={competitor} />
      </XCompanyGroup>
    ))
  }

  return (
    <>
      <XPeopleAccounts
        competitors={withPeople}
        companies={
          hasManyCompanies ? { read: read.length, total: competitors.length } : undefined
        }
      />
      <XPeopleCards competitors={withPeople} hasManyCompanies={hasManyCompanies} />
      <XPeopleThemes competitors={withPeople} />
      <XPeoplePosts competitors={withPeople} hasManyCompanies={hasManyCompanies} />
      <XPeopleAbout competitors={withPeople} />
      <XPeopleSearches competitors={listed} />
    </>
  )
}
