import { TiktokMarket, TiktokQueryStatus, type TiktokRoundData } from '@/api/models/tiktok-round-data'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { hasBrazilCreator } from '@/pages/channel/tiktok/utils/creator-readings'
import { CollectedPart, explainEmpty } from '@/pages/channel/tiktok/utils/empty-reason'
import { getRoundScript, listNumbers } from '@/pages/channel/tiktok/utils/round-script'

const MAX_SUGGESTIONS = 3
const FORMAT_BLOCKS = ['Buscas da categoria', 'Vídeos por dentro', 'Anúncios do Brasil e dos EUA']
const CREATOR_BLOCKS = ['Buscas de marca', 'Buscas da categoria', 'Perfis de criadores']
const NO_TEST_TEXT = 'Nenhum teste sugerido: cada teste parte de um formato sugerido.'
const LIST_FORMAT = new Intl.ListFormat('pt-BR')

type Shortage = {
  count: number
  one: string
  many: string
  notCollectedReason?: string
}

type SuggestionShortages = {
  formats: string | null
  creators: string | null
  tests: string | null
}

function nameSubject({ count, one, many }: Shortage): string {
  return count === 0 ? `Nenhum ${one}` : `Menos de 3 ${many}`
}

function describeShortage(shortage: Shortage): string {
  const { count, notCollectedReason } = shortage
  const subject = nameSubject(shortage)

  if (notCollectedReason) return `${subject}: ${notCollectedReason}.`

  const limit = count === 0 ? 'uma sugestão' : `mais que ${count}`

  return `${subject}: a evidência desta rodada não sustenta ${limit}.`
}

function listMissingReadings(data: TiktokRoundData, titles: string[]): string[] {
  const done = new Set(
    data.queries.filter((query) => query.status === TiktokQueryStatus.DONE).map((query) => query.number),
  )

  return getRoundScript(data)
    .blocks.filter((block) => titles.includes(block.title))
    .filter((block) => !listNumbers(block.first, block.last).some((number) => done.has(number)))
    .map((block) => block.title.charAt(0).toLowerCase() + block.title.slice(1))
}

function describePagesShortage(data: TiktokRoundData, shortage: Shortage, titles: string[]): string {
  const missing = listMissingReadings(data, titles)

  if (missing.length === 0) return describeShortage(shortage)

  return `${nameSubject(shortage)}. Esta rodada não trouxe: ${LIST_FORMAT.format(missing)}.`
}

function explainBrazilCreators(data: TiktokRoundData): string | undefined {
  if (hasBrazilCreator(data)) return undefined

  return explainEmpty(data, { part: CollectedPart.CREATORS, market: TiktokMarket.BRAZIL })
}

export function readSuggestionShortages(data: TiktokRoundData): SuggestionShortages {
  const { formats, creatorsToContact, tests } = data.opportunities
  const hasSavedPages = readTiktokPages(data) !== null
  const formatShortage = { count: formats.length, one: 'formato sugerido', many: 'formatos' }
  const creatorShortage = { count: creatorsToContact.length, many: 'criadores' }
  const describeFormats = () =>
    hasSavedPages ? describePagesShortage(data, formatShortage, FORMAT_BLOCKS) : describeShortage(formatShortage)
  const describeCreators = () =>
    hasSavedPages
      ? describePagesShortage(data, { ...creatorShortage, one: 'criador sugerido' }, CREATOR_BLOCKS)
      : describeShortage({
          ...creatorShortage,
          one: 'criador do Brasil sugerido',
          notCollectedReason: explainBrazilCreators(data),
        })

  return {
    formats: formats.length < MAX_SUGGESTIONS ? describeFormats() : null,
    creators: creatorsToContact.length < MAX_SUGGESTIONS ? describeCreators() : null,
    tests: hasSavedPages && formats.length === 0 && tests.length === 0 ? NO_TEST_TEXT : null,
  }
}
