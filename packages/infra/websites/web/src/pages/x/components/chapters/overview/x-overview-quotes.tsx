import { XStageStatus } from '@/api/models/x'
import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XMentionCard } from '@/pages/x/components/competitor/mentions/x-mention-card'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { describeXEmptyPart } from '@/pages/x/utils/x-missing-situation'

const TITLE = 'O público em três frases'

export function XOverviewQuotes() {
  const { round } = useXRound()
  const mentions = round.competitors.flatMap((competitor) =>
    competitor.mentions.map((mention) => ({ competitor, mention })),
  )
  const quotes = (round.synthesis?.publicQuotes ?? []).map((url) => {
    const key = buildXPostFocusKey(url)
    return { url, found: mentions.find((item) => buildXPostFocusKey(item.mention.url) === key) }
  })
  const found = quotes.flatMap((quote) => (quote.found ? [quote.found] : []))
  const lost = quotes.filter((quote) => !quote.found)

  const describeEmpty = () => {
    if (!round.synthesis) {
      return 'As três frases entram com a síntese.'
    }

    return round.synthesis.publicQuotes === null
      ? describeXEmptyPart('as frases do público', XStageStatus.NOT_STARTED)
      : 'A síntese não trouxe frases do público.'
  }

  return (
    <section aria-label={TITLE}>
      <ChapterPart id="x-visao-frases" title={TITLE}>
        {quotes.length === 0 && (
          <p className={X_EMPTY_CARD_CLASS_NAME}>{describeEmpty()}</p>
        )}
        {found.length > 0 && (
          <ul aria-label="Frases do público" className="grid gap-3 lg:grid-cols-3">
            {found.map(({ competitor, mention }) => (
              <XMentionCard
                key={mention.url}
                mention={mention}
                competitor={competitor}
                showsCompany
                isFocusTarget={false}
              />
            ))}
          </ul>
        )}
        {lost.map(({ url }) => (
          <p key={url} className={X_EMPTY_CARD_CLASS_NAME}>
            Uma frase apontada pela síntese não está nas menções gravadas.{' '}
            <XExternalLink href={url}>Abrir no X</XExternalLink>
          </p>
        ))}
      </ChapterPart>
    </section>
  )
}
