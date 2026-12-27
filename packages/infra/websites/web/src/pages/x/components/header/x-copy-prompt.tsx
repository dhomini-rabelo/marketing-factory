import { useRef, useState } from 'react'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'

type XCopyPromptProps = {
  promptText: string
  label: string
  variant: 'primary' | 'secondary'
}

export function XCopyPrompt({ promptText, label, variant }: XCopyPromptProps) {
  const promptRef = useRef<HTMLPreElement>(null)
  const [isPromptVisible, setIsPromptVisible] = useState(false)

  return (
    <div className="[&>div]:mt-0">
      <CopyButton
        textToCopy={promptText}
        selectableRef={promptRef}
        label={label}
        variant={variant}
        onCopyFailed={() => setIsPromptVisible(true)}
      />
      {isPromptVisible && (
        <pre
          ref={promptRef}
          className="absolute inset-x-0 z-30 mt-2 max-h-64 sm:left-auto sm:w-[min(480px,90vw)] overflow-auto whitespace-pre-wrap break-words rounded-1 bg-code-bg px-3 py-2.5 font-mono text-xs text-code-text shadow-2"
        >
          {promptText}
        </pre>
      )}
    </div>
  )
}
