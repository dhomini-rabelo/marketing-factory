import type { XSignal } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_CREATORS_DESTINATION } from '@/pages/x/utils/x-destination'

type XCreatorsQuestionVideoProps = {
  url: string
  signals: XSignal[]
  handle: string | undefined
}

export function XCreatorsQuestionVideo({ url, signals, handle }: XCreatorsQuestionVideoProps) {
  const { goTo } = useXNavigation()

  return (
    <div className="grid gap-2">
      {signals.map((signal) => (
        <XQuote
          key={signal.id}
          text={signal.quote}
          language={signal.language}
          translation={signal.quotePt}
        />
      ))}
      {handle ? (
        <button
          type="button"
          className="justify-self-start font-semibold text-brand underline"
          onClick={() => goTo(X_CREATORS_DESTINATION, buildXPostFocusKey(url))}
        >
          Abrir o vídeo de @{handle}
        </button>
      ) : (
        <p>
          <XExternalLink href={url}>Abrir o vídeo no X</XExternalLink>
        </p>
      )}
    </div>
  )
}
