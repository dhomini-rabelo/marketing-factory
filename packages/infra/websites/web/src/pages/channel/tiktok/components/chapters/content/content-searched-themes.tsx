import { ContentSearchedThemeRow } from '@/pages/channel/tiktok/components/chapters/content/content-searched-theme-row'
import { DataTable } from '@/pages/channel/tiktok/components/data-table'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { listAnnotatedItems } from '@/pages/channel/tiktok/utils/annotated-items'
import { CollectedPart, explainEmpty } from '@/pages/channel/tiktok/utils/empty-reason'
import { MARKET_LABELS, MARKETS } from '@/pages/channel/tiktok/utils/markets'
import { describeMissing, isMissing } from '@/pages/channel/tiktok/utils/round-values'
import { crossSearchedThemes } from '@/pages/channel/tiktok/utils/searched-themes'
import { tallySheets } from '@/pages/channel/tiktok/utils/tally-sheets'

const COLUMNS = [
  { label: 'Tema buscado', width: 250 },
  { label: 'Popularidade', width: 120 },
  { label: 'Oportunidade', width: 130 },
  { label: 'Aparece nos anúncios e vídeos anotados?' },
]

export function ContentSearchedThemes() {
  const { round } = useTiktokRound()

  return (
    <div className="grid gap-2">
      <h3 className="text-[14px] font-bold">Temas buscados e o que já aparece em vídeo</h3>
      {MARKETS.map((market) => {
        const themes = round.data.content.themes[market]

        if (isMissing(themes) || themes.length === 0) {
          return (
            <p key={market} className="rounded-2 bg-code-bg px-3 py-2 text-[12.5px] italic text-attention">
              {MARKET_LABELS[market]}:{' '}
              {isMissing(themes)
                ? describeMissing(themes)
                : explainEmpty(round.data, { part: CollectedPart.THEMES, market })}
            </p>
          )
        }

        const tally = tallySheets(listAnnotatedItems(round.data, market), 'theme')
        const crossed = crossSearchedThemes(themes, tally)

        return (
          <div key={market} className="rounded-3 bg-card p-3 shadow-1">
            <DataTable label={`Temas buscados: ${MARKET_LABELS[market]}`} columns={COLUMNS}>
              {crossed.map((searched, index) => (
                <ContentSearchedThemeRow
                  key={`${searched.theme.term}-${index}`}
                  searched={searched}
                  total={tally.total}
                  exampleIndex={crossed.slice(0, index).filter(({ match }) => match === searched.match).length}
                />
              ))}
            </DataTable>
          </div>
        )
      })}
    </div>
  )
}
