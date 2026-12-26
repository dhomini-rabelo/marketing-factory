import { useEffect, useRef } from 'react'
import type { SeoPageTabSlug } from '@/pages/seo/utils/seo-page-tabs'

export function useTabStartScroll(slug: SeoPageTabSlug) {
  const anchorRef = useRef<HTMLDivElement>(null)
  const previousSlugRef = useRef(slug)

  useEffect(() => {
    if (previousSlugRef.current === slug) return
    previousSlugRef.current = slug

    const anchor = anchorRef.current
    if (anchor && anchor.getBoundingClientRect().top < 0) anchor.scrollIntoView()
  }, [slug])

  return { anchorRef }
}
