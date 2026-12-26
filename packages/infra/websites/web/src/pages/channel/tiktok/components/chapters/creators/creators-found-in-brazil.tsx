import { TiktokQueryStatus } from '@/api/models/tiktok-round-data'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { SCRIPT_BLOCKS } from '@/pages/channel/tiktok/utils/script-blocks'

const TIKTOK_ONE_BLOCK = 'A'

export function CreatorsFoundInBrazil() {
  const { round } = useTiktokRound()
  const { queries } = round.data
  const { foundInBrazil, searchedWords } = round.data.creators
  const toolQueries = SCRIPT_BLOCKS.find((block) => block.id === TIKTOK_ONE_BLOCK)?.queries ?? []
  const brazilToolQueries = toolQueries.filter(({ country }) => country === 'Brasil')
  const wasSearched = queries.some(
    (query) =>
      query.status === TiktokQueryStatus.DONE && brazilToolQueries.some(({ number }) => number === query.number),
  )

  if (!wasSearched) return null

  return (
    <div className="grid gap-0.5 text-[12.5px] text-ink-2">
      <p className="font-semibold">Criadores do Brasil achados: {foundInBrazil}</p>
      {searchedWords.length > 0 && <p>Palavras usadas nas buscas dos dois mercados: {searchedWords.join(', ')}</p>}
    </div>
  )
}
