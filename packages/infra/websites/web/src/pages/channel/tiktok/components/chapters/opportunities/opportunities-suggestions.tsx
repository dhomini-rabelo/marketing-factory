import type { TiktokTestSuggestion } from '@/api/models/tiktok-round-data'
import { OpportunitiesCreatorsTable } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-creators-table'
import { OpportunitiesFormatCard } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-format-card'
import { OpportunitiesTestBlock } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-test-block'
import { ExampleLine } from '@/pages/channel/tiktok/components/shared/example-line'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { findInspirations } from '@/pages/channel/tiktok/utils/inspirations'
import { readSuggestionShortages } from '@/pages/channel/tiktok/utils/suggestion-shortage'

const SHORTAGE_CLASSES = 'text-[12.5px] font-semibold text-attention'

function describeWarning(tests: TiktokTestSuggestion[]): string {
  const [first] = tests
  const isSameCount = tests.every((test) => test.publications === first.publications)
  const count = isSameCount
    ? `${first.publications} ${first.publications === 1 ? 'publicação' : 'publicações'}`
    : 'poucas publicações'

  return `Com ${count} por formato, o resultado aponta uma direção; não é prova.`
}

export function OpportunitiesSuggestions() {
  const { round } = useTiktokRound()
  const { formats, creatorsToContact, tests } = round.data.opportunities
  const findTests = (formatTitle: string) => tests.filter((test) => test.formatTitle === formatTitle)
  const unmatchedTests = tests.filter((test) => !formats.some((format) => format.title === test.formatTitle))
  const inspirations = findInspirations(
    round.data,
    tests.flatMap((test) => test.inspiredByIds),
  )
  const evidences = [...formats, ...creatorsToContact, ...tests, ...inspirations].flatMap(
    (item) => item.evidence ?? [],
  )
  const shortages = readSuggestionShortages(round.data)

  return (
    <>
      <ExampleLine evidences={evidences}>Os itens com o selo “exemplo” são inventados para mostrar a tela.</ExampleLine>
      <h4 className="text-[14px] font-bold">Formatos para testar na sua conta, um teste para cada</h4>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-3">
        {formats.map((suggestion, index) => (
          <OpportunitiesFormatCard
            key={suggestion.title}
            position={index + 1}
            suggestion={suggestion}
            tests={findTests(suggestion.title)}
          />
        ))}
        {unmatchedTests.map((test) => (
          <article key={test.title} aria-label={test.title} className="rounded-3 bg-card shadow-1">
            <OpportunitiesTestBlock test={test} />
          </article>
        ))}
      </div>
      {shortages.formats && <p className={SHORTAGE_CLASSES}>{shortages.formats}</p>}
      {shortages.tests && <p className={SHORTAGE_CLASSES}>{shortages.tests}</p>}
      {tests.length > 0 && (
        <p className="text-[12.5px] text-ink-2">
          <b className="text-ink">{describeWarning(tests)}</b> Se a conta não tem histórico, compare os vídeos novos entre si.
          O teste de tom, com e sem humor, vem depois, no formato que for melhor.
        </p>
      )}
      {creatorsToContact.length > 0 && <OpportunitiesCreatorsTable suggestions={creatorsToContact} />}
      {shortages.creators && <p className={SHORTAGE_CLASSES}>{shortages.creators}</p>}
    </>
  )
}
