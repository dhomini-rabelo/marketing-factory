import { scrollToSection } from '@/layout/utils/scroll-to-section'

export type ChapterShortcut = { id: string; label: string }

type ChapterShortcutsProps = {
  label: string
  shortcuts: ChapterShortcut[]
}

export function ChapterShortcuts({ label, shortcuts }: ChapterShortcutsProps) {
  if (shortcuts.length === 0) return null

  return (
    <nav aria-label={label} className="flex flex-wrap gap-1.5 border-t border-line pt-2.5">
      {shortcuts.map((shortcut) => (
        <button
          key={shortcut.id}
          type="button"
          className="rounded-full border border-line px-3 py-1 text-[12px] font-semibold text-brand hover:border-brand"
          onClick={() => scrollToSection(shortcut.id)}
        >
          {shortcut.label}
        </button>
      ))}
    </nav>
  )
}
