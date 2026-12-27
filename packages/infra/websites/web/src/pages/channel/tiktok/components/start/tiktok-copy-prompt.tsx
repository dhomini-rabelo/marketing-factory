import { useRef, useState } from 'react'
import { useParams } from 'react-router'
import { API_URL } from '@/core/config'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'
import { buildAnalysisPrompt } from '@/pages/channel/tiktok/utils/build-analysis-prompt'

type TiktokCopyPromptProps = {
  scriptVersion?: 2
  label?: string
}

export function TiktokCopyPrompt({ scriptVersion, label = 'Copiar prompt' }: TiktokCopyPromptProps) {
  const { projectId = '' } = useParams()
  const promptRef = useRef<HTMLPreElement>(null)
  const [isPromptVisible, setIsPromptVisible] = useState(false)
  const promptText = buildAnalysisPrompt({ projectId, apiUrl: API_URL, scriptVersion })

  return (
    <div className="relative w-56 [&>div]:mt-0">
      <CopyButton
        textToCopy={promptText}
        selectableRef={promptRef}
        label={label}
        variant="secondary"
        onCopyFailed={() => setIsPromptVisible(true)}
      />
      {isPromptVisible && (
        <div className="absolute right-0 z-10 mt-2 grid w-[min(480px,90vw)] gap-1 rounded-1 bg-card p-1.5 shadow-2">
          <button
            type="button"
            className="justify-self-end text-xs font-semibold text-brand"
            onClick={() => setIsPromptVisible(false)}
          >
            fechar
          </button>
          <pre
            ref={promptRef}
            className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-1 bg-code-bg px-3 py-2.5 font-mono text-xs text-code-text"
          >
            {promptText}
          </pre>
        </div>
      )}
    </div>
  )
}
