import { useCallback, useState } from 'react'
import type { ResearchSection } from '@/pages/reddit/utils/build-research-page'
import { scrollToSection } from '@/pages/reddit/utils/reddit-sections'

type UseOpenAppendicesInput = {
  sections: ResearchSection[]
  knownSlugs: ReadonlySet<string>
}

export function useOpenAppendices({ sections, knownSlugs }: UseOpenAppendicesInput) {
  const [openSlugs, setOpenSlugs] = useState<ReadonlySet<string>>(new Set<string>())
  const [targetSlug, setTargetSlug] = useState<string | null>(null)

  const openDocument = useCallback(
    (slug: string) => {
      const section = sections.find((item) => item.slug === slug)
      if (section) return scrollToSection(section.id)

      setOpenSlugs((previous) => new Set(previous).add(slug))
      setTargetSlug(slug)
    },
    [sections],
  )
  const toggle = useCallback((slug: string) => {
    setOpenSlugs((previous) => {
      const next = new Set(previous)
      if (!next.delete(slug)) next.add(slug)

      return next
    })
  }, [])
  const clearTarget = useCallback(() => setTargetSlug(null), [])

  return { state: { openSlugs, targetSlug, knownSlugs }, actions: { openDocument, toggle, clearTarget } }
}
