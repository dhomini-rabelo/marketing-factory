import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XProfileStatus } from '@/api/models/x-competitor'
import { buildFoundCompetitor, NAME } from '@/pages/x/__tests__/x-competitor-fixtures'
import { renderXChapter } from '@/pages/x/__tests__/x-render-chapter'
import { buildRound } from '@/pages/x/__tests__/x-util-fixtures'
import { XCreatorsChapter } from '@/pages/x/components/chapters/creators/x-creators-chapter'
import { XGapsChapter } from '@/pages/x/components/chapters/gaps/x-gaps-chapter'
import { XMentionsChapter } from '@/pages/x/components/chapters/mentions/x-mentions-chapter'
import { XMomentsChapter } from '@/pages/x/components/chapters/moments/x-moments-chapter'
import { XPeopleChapter } from '@/pages/x/components/chapters/people/x-people-chapter'
import { X_WAITS_FOR_PILOT } from '@/pages/x/utils/x-round-state'

const found = buildFoundCompetitor()
const withoutAccount = buildFoundCompetitor({
  name: 'Fathom',
  profile: { ...found.profile, status: XProfileStatus.NOT_FOUND },
})
const round = buildRound({ competitors: [found, withoutAccount] })

function groups(chapter: string) {
  return within(screen.getByRole('region', { name: chapter }))
    .queryAllByRole('group', { name: /^(tl;dv|Fathom)$/ })
    .map((group) => group.getAttribute('aria-label'))
}

describe('X chapters', () => {
  it('groups what people say by company', () => {
    renderXChapter(<XMentionsChapter />, round)

    expect(groups('O que falam')).toEqual([NAME, 'Fathom'])
  })

  it('lists people only for companies with account', () => {
    renderXChapter(<XPeopleChapter />, round)

    expect(groups('Pessoas')).toEqual([NAME])
  })

  it('says what a chapter will show when nothing was read', () => {
    renderXChapter(
      <>
        <XMentionsChapter />
        <XMomentsChapter />
        <XGapsChapter />
      </>,
      buildRound(),
    )

    expect(screen.getByText(/Vai mostrar o que falam de cada empresa/)).toBeInTheDocument()
    expect(screen.getByText(/Vai mostrar os acontecimentos/)).toBeInTheDocument()
    expect(screen.getByText(/Entra com 3 empresas lidas. Hoje há 0./)).toBeInTheDocument()
  })

  it('says what the creators chapter will show before they are read', () => {
    renderXChapter(<XCreatorsChapter />, buildRound())

    expect(
      screen.getByText(/^Ainda não lido\. Vai mostrar quem faz vídeo sobre isso/),
    ).toBeInTheDocument()
  })

  it('says that the creators wait for the pilot', () => {
    renderXChapter(<XCreatorsChapter isWaitingForPilot />, buildRound())

    expect(screen.getByText(X_WAITS_FOR_PILOT)).toBeInTheDocument()
  })
})
