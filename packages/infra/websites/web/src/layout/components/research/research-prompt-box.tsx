import { useRef, useState, type ReactNode, type SyntheticEvent } from 'react'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'

type ResearchPromptBoxProps = {
  promptText: string
  promptLabel: string
  copyLabel: string
  copyVariant: 'primary' | 'secondary'
  children?: ReactNode
}

export function ResearchPromptBox({ promptText, promptLabel, copyLabel, copyVariant, children }: ResearchPromptBoxProps) {
  const promptRef = useRef<HTMLPreElement>(null)
  const [isOpen, setIsOpen] = useState(false)

  function handleToggle(event: SyntheticEvent<HTMLDetailsElement>) {
    setIsOpen(event.currentTarget.open)
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <div className="[&>div]:mt-0 [&_button]:w-auto [&_button]:px-4 [&_button]:py-2">
        <CopyButton
          textToCopy={promptText}
          selectableRef={promptRef}
          label={copyLabel}
          variant={copyVariant}
          onCopyFailed={() => setIsOpen(true)}
        />
      </div>
      <details className="min-w-0 open:basis-full" open={isOpen} onToggle={handleToggle}>
        <summary className="cursor-pointer text-[12.5px] font-semibold text-ink-2">Ver prompt</summary>
        {children && <div className="mt-1.5 grid gap-1.5">{children}</div>}
        <pre
          ref={promptRef}
          aria-label={promptLabel}
          className="mt-1.5 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-1 bg-code-bg px-3 py-2.5 font-mono text-xs leading-[1.55] text-code-text [overflow-wrap:anywhere]"
        >
          {promptText}
        </pre>
      </details>
    </div>
  )
}
