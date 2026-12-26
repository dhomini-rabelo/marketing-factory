import { useRef, useState } from 'react'
import { useParams } from 'react-router'
import { API_URL } from '@/core/config'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'
import { buildAnalysisPrompt } from '@/pages/channel/tiktok/utils/build-analysis-prompt'

export function TiktokCopyPrompt() {
  const { projectId = '' } = useParams()
  const promptRef = useRef<HTMLPreElement>(null)
  const [isPromptVisible, setIsPromptVisible] = useState(false)
  const promptText = buildAnalysisPrompt({ projectId, apiUrl: API_URL })

  return (
    <div className="relative w-56 [&>div]:mt-0">
      <CopyButton
        textToCopy={promptText}
        selectableRef={promptRef}
        label="Copiar prompt"
        variant="secondary"
        onCopyFailed={() => setIsPromptVisible(true)}
      />
      {isPromptVisible && (
        <pre
          ref={promptRef}
          className="absolute right-0 z-10 mt-2 max-h-64 w-[min(480px,90vw)] overflow-auto whitespace-pre-wrap break-words rounded-1 bg-code-bg px-3 py-2.5 font-mono text-xs text-code-text shadow-2"
        >
          {promptText}
        </pre>
      )}
    </div>
  )
}
