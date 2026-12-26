import { useRef, useState, type SyntheticEvent } from 'react'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'

type ResearchPromptBoxProps = {
  promptKind: 'grok' | 'claude'
  promptText: string
  promptLabel: string
  copyLabel: string
  copyVariant: 'primary' | 'secondary'
}

export function ResearchPromptBox({
  promptKind,
  promptText,
  promptLabel,
  copyLabel,
  copyVariant,
}: ResearchPromptBoxProps) {
  const promptRef = useRef<HTMLPreElement>(null)
  const [isOpen, setIsOpen] = useState(false)

  function handleToggle(event: SyntheticEvent<HTMLDetailsElement>) {
    setIsOpen(event.currentTarget.open)
  }

  return (
    <div className="grid gap-2">
      <details data-prompt={promptKind} open={isOpen} onToggle={handleToggle}>
        <summary className="cursor-pointer text-[12.5px] font-semibold text-ink-2">Ver prompt</summary>
        <pre
          ref={promptRef}
          aria-label={promptLabel}
          className="mt-1.5 max-h-48 overflow-y-auto whitespace-pre-wrap break-words rounded-1 bg-code-bg px-3 py-2.5 font-mono text-xs leading-[1.55] text-code-text"
        >
          {promptText}
        </pre>
      </details>
      <div className="[&>div]:mt-0 [&_button]:p-2">
        <CopyButton
          textToCopy={promptText}
          selectableRef={promptRef}
          label={copyLabel}
          variant={copyVariant}
          onCopyFailed={() => setIsOpen(true)}
        />
      </div>
    </div>
  )
}
