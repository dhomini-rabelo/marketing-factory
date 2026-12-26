import { useRef, useState } from 'react'
import { useParams } from 'react-router'
import { API_URL } from '@/core/config'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'
import { buildSeoPrompt } from '@/layout/utils/prompts/build-seo-prompt'
import { cn } from '@/layout/utils/styles'
import { SeoStartSteps } from '@/pages/seo/components/seo-start/seo-start-steps'

export function SeoStartReady() {
  const { projectId = '' } = useParams()
  const promptRef = useRef<HTMLPreElement>(null)
  const [isPromptOpen, setIsPromptOpen] = useState(false)
  const promptText = buildSeoPrompt({ projectId, apiUrl: API_URL })

  function handleTogglePrompt() {
    setIsPromptOpen(!isPromptOpen)
  }

  function handleCopyFailed() {
    setIsPromptOpen(true)
  }

  return (
    <div className="grid gap-3 rounded-3 bg-card p-5 shadow-1">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <SeoStartSteps />
        <div className="w-60 [&>div]:mt-0">
          <CopyButton
            textToCopy={promptText}
            selectableRef={promptRef}
            label="Copiar prompt"
            variant="primary"
            onCopyFailed={handleCopyFailed}
          />
        </div>
      </div>
      <button
        type="button"
        aria-expanded={isPromptOpen}
        className="justify-self-start text-[12.5px] font-semibold text-brand hover:underline"
        onClick={handleTogglePrompt}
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
