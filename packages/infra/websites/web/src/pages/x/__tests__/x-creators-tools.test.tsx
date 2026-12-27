import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XCreatorsTools } from '@/pages/x/components/creators/x-creators-tools'
import { buildCreator, buildCreatorsDocument, buildVideo, renderXSection } from './x-creators-fixtures'

const expectedCompetitors = [{ name: 'tl;dv', normalizedName: 'tl;dv' }]

describe('ferramentas citadas', () => {
  it('counts videos and creators of every tool, ignoring the case', () => {
    const creators = buildCreatorsDocument({
      creators: [
        buildCreator({
          videos: [
            buildVideo({ tools: ['TL;DV', 'tl;dv', 'Zoom'] }),
            buildVideo({ url: 'https://x.com/ana/status/102', tools: ['zoom'] }),
            buildVideo({ url: 'https://x.com/ana/status/103', tools: [] }),
          ],
        }),
        buildCreator({
          handle: 'bia',
          videos: [buildVideo({ url: 'https://x.com/bia/status/1', tools: ['Zoom', 'Loom'] })],
        }),
      ],
    })
    renderXSection(<XCreatorsTools creators={creators} />, {
      round: { creators, expectedCompetitors },
    })
    const rows = within(screen.getByRole('table', { name: 'Ferramentas citadas' }))
      .getAllByRole('row')
      .slice(1)

    expect(rows.map((row) => row.textContent)).toEqual(['Zoom32', 'Loom11', 'tl;dv11'])
    expect(screen.getByText('Vídeos sem ferramenta citada: 1')).toBeInTheDocument()
  })

  it('says that no tool was found instead of showing zeros', () => {
    const creators = buildCreatorsDocument({
      creators: [buildCreator({ videos: [buildVideo({ tools: [] })] })],
    })
    renderXSection(<XCreatorsTools creators={creators} />)

    expect(
      screen.getByText('Procuramos e não achamos ferramenta citada nos vídeos.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })
})
