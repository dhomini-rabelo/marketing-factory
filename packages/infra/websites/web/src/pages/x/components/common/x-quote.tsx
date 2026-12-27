type XQuoteProps = {
  text: string
  language: string | null
  translation?: string | null
  isTruncated?: boolean
}

export function XQuote({ text, language, translation, isTruncated }: XQuoteProps) {
  return (
    <blockquote className="border-l-[3px] border-brand pl-2.5 [overflow-wrap:anywhere]">
      <p lang={language ?? undefined} className="whitespace-pre-wrap">
        {text}
      </p>
      {translation && (
        <p lang="pt-BR" className="mt-1 whitespace-pre-wrap text-ink-2">
          {translation}
        </p>
      )}
      {isTruncated && <p className="mt-1 text-xs text-ink-3">texto cortado</p>}
    </blockquote>
  )
}
