import type { XStageStatus } from '@/api/models/x'
import {
  XContentLanguage,
  type XCategoryDocument,
  type XCategoryTerm,
} from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { listXCategoryQuotes, type XCategoryQuote } from '@/pages/x/utils/x-category'
import { formatXDate } from '@/pages/x/utils/format-x-date'

type XCategoryTermsProps = {
  category: XCategoryDocument
  stage: XStageStatus
}

const COLUMNS = [
  { language: XContentLanguage.PT, title: 'Em português' },
  { language: XContentLanguage.EN, title: 'Em inglês' },
]

function XTermQuote({ quote }: { quote: XCategoryQuote }) {
  return (
    <li className="grid gap-1">
      {quote.text !== null && (
        <XQuote
          text={quote.text}
          language={quote.language}
          translation={quote.textPt}
          isTruncated={quote.isTruncated}
        />
      )}
      <p className="text-xs text-ink-2">
        {quote.date ? formatXDate(quote.date) : 'sem data'} ·{' '}
        <XExternalLink href={quote.url}>Abrir no X</XExternalLink>
      </p>
    </li>
  )
}

function XTerm({ term, category }: { term: XCategoryTerm; category: XCategoryDocument }) {
  const quotes = listXCategoryQuotes(category, term.quoteUrls)

  return (
    <XDetails
      summary={
        <span className="[overflow-wrap:anywhere]">
          <span lang={term.language} className="font-semibold">
            {term.term}
          </span>{' '}
          <span className="text-xs text-ink-3">
            {quotes.length} {quotes.length === 1 ? 'frase' : 'frases'}
          </span>
        </span>
      }
    >
      <ul aria-label={`Frases com ${term.term}`} className="grid gap-3">
        {quotes.map((quote) => (
          <XTermQuote key={quote.url} quote={quote} />
        ))}
      </ul>
    </XDetails>
  )
}

export function XCategoryTerms({ category, stage }: XCategoryTermsProps) {
  const allTerms = category.terms ?? []

  return (
    <XPartState
      what="as palavras que o público usa"
      stage={stage}
      hasData={allTerms.length > 0}
    >
      <div className="grid items-start gap-3 md:grid-cols-2">
        {COLUMNS.map(({ language, title }) => {
          const terms = allTerms.filter((term) => term.language === language)

          return (
            <section
              key={language}
              aria-label={title}
              className="min-w-0 rounded-3 bg-card text-[13px] shadow-1"
            >
              <h4 className="border-b border-line px-3.5 py-2 text-xs font-semibold text-ink-3">
                {title}
              </h4>
              {terms.map((term) => (
                <XTerm key={term.term} term={term} category={category} />
              ))}
              {terms.length === 0 && (
                <p className="px-3.5 py-2.5 text-ink-2">Nenhum termo anotado.</p>
              )}
            </section>
          )
        })}
      </div>
    </XPartState>
  )
}
