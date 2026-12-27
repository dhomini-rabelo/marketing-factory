import { TiktokQueryStatus } from '@/api/models/tiktok-round-data'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { getRoundScript } from '@/pages/channel/tiktok/utils/round-script'

export function CreatorsFoundInBrazil() {
  const { round } = useTiktokRound()
  const { queries } = round.data
  const { foundInBrazil, searchedWords } = round.data.creators
  const { brazilCreatorSearches } = getRoundScript(round.data)
  const wasSearched = queries.some(
    (query) => query.status === TiktokQueryStatus.DONE && brazilCreatorSearches.includes(query.number),
  )

  if (!wasSearched) return null

  return (
    <div className="grid gap-0.5 text-[12.5px] text-ink-2">
      <p className="font-semibold">Criadores do Brasil achados: {foundInBrazil}</p>
      {searchedWords.length > 0 && <p>Palavras usadas nas buscas dos dois mercados: {searchedWords.join(', ')}</p>}
    </div>
  )
}
