import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { YoutubeResearch } from '@/api/models/youtube-research'
import { YOUTUBE_CHAPTERS } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { BAKERY_RESEARCH, FORNO_DA_VILA, PAO_TRIGAL } from '@/pages/youtube/__tests__/utils/youtube-research-fixture'
import { CompetitorsChapter } from '@/pages/youtube/components/chapters/competitors/competitors-chapter'
import { SummaryChapter } from '@/pages/youtube/components/chapters/summary/summary-chapter'
import { CompetitorDetail } from '@/pages/youtube/components/competitor/competitor-detail'

const BAKERY_STUDY: YoutubeResearch = { ...BAKERY_RESEARCH, chapters: YOUTUBE_CHAPTERS }

describe('YouTube research of another project', () => {
  it('names the home market after the project in the opening and in the conclusions', () => {
    render(<SummaryChapter research={BAKERY_STUDY} />)

    const [home] = within(screen.getByRole('list', { name: 'Conclusões' })).getAllByRole('listitem')

    expect(within(home!).getByText('Portugal')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Resumo' })).toHaveTextContent('Portugal')
    expect(screen.queryByText('Brasil', { exact: true })).not.toBeInTheDocument()
  })

  it('says that a competitor has no channel instead of counting its videos', () => {
    render(<CompetitorDetail competitor={FORNO_DA_VILA} research={BAKERY_STUDY} />)

    expect(screen.queryByRole('link', { name: /canal no YouTube/ })).not.toBeInTheDocument()
    expect(screen.getByText('sem canal no YouTube')).toBeInTheDocument()
    expect(screen.getByText(/Forno da Vila não tem canal no YouTube/)).toBeInTheDocument()
    expect(screen.queryByText('Vídeos lidos')).not.toBeInTheDocument()
  })

  it('links the channel of a competitor that has one', () => {
    render(<CompetitorDetail competitor={PAO_TRIGAL} research={BAKERY_STUDY} />)

    expect(screen.getByRole('link', { name: /canal no YouTube/ })).toHaveAttribute('href', PAO_TRIGAL.channelUrl)
  })

  it('lists both competitors of the project', () => {
    render(<CompetitorsChapter research={BAKERY_STUDY} />)

    const region = screen.getByRole('region', { name: 'Concorrentes' })

    expect(region).toHaveTextContent('Pão Trigal')
    expect(region).toHaveTextContent('Forno da Vila')
    expect(region).toHaveTextContent('sem canal no YouTube')
  })
})
