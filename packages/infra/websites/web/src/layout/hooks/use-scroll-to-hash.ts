import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { holdSectionInPlace } from '@/layout/utils/hold-section-in-place'
import { scrollToSection } from '@/layout/utils/scroll-to-section'

export function useScrollToHash() {
  const { hash } = useLocation()
  const [openingHash] = useState(hash)

  useEffect(() => {
    if (!hash) return

    const sectionId = hash.slice(1)
    if (hash !== openingHash) return scrollToSection(sectionId)

    scrollToSection(sectionId, 'instant')
    return holdSectionInPlace(sectionId)
  }, [hash, openingHash])
}
