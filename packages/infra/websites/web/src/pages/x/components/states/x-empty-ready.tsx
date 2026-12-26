import { useRef, useState } from 'react'
import { useParams } from 'react-router'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'
import { chooseXPrompt } from '@/layout/utils/prompts/build-x-prompt'
import { cn } from '@/layout/utils/styles'
import { buildXChoicePrompt } from '@/pages/x/components/header/build-x-choice-prompt'
import { XEmptySteps } from '@/pages/x/components/states/x-empty-steps'
import { describeXCollectTime, X_COLLECT_RISK } from '@/pages/x/utils/x-collect-time'

type XEmptyReadyProps = {
  names: string[]
}

export function XEmptyReady({ names }: XEmptyReadyProps) {
  const { projectId = '' } = useParams()
  const promptRef = useRef<HTMLPreElement>(null)
  const [isPromptOpen, setIsPromptOpen] = useState(false)
  const promptText = buildXChoicePrompt(chooseXPrompt([], { startNew: false }), projectId)

  return (
    <div className="grid gap-3 rounded-3 bg-card p-5 shadow-1">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <XEmptySteps />
        <div className="w-full sm:w-60 [&>div]:mt-0">
          <CopyButton
            textToCopy={promptText}
            selectableRef={promptRef}
            label="Copiar prompt"
            variant="primary"
            onCopyFailed={() => setIsPromptOpen(true)}
          />
        </div>
      </div>
      <p className="flex flex-wrap gap-x-3 gap-y-1 text-[12.5px] text-ink-2">
        {names.length > 0 && <span>{describeXCollectTime(names)}</span>}
        <span>{X_COLLECT_RISK}</span>
      </p>
      <button
        type="button"
        aria-expanded={isPromptOpen}
        className="justify-self-start text-[12.5px] font-semibold text-brand hover:underline"
        onClick={() => setIsPromptOpen(!isPromptOpen)}
      >
        {isPromptOpen ? '▾ Ocultar o prompt' : '▸ Ver o prompt'}
      </button>
      <pre
        ref={promptRef}
        aria-hidden={!isPromptOpen}
        className={cn(
          isPromptOpen
            ? 'max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-1 bg-code-bg px-3 py-2.5 font-mono text-xs leading-[1.55] text-code-text'
            : 'sr-only',
        )}
      >
        {promptText}
      </pre>
    </div>
  )
}
