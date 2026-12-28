import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { scrollToSection } from '@/layout/utils/scroll-to-section'

export function useScrollToHash() {
  const { hash } = useLocation()
  const [openingHash] = useState(hash)

  useEffect(() => {
    if (hash) scrollToSection(hash.slice(1), hash === openingHash ? 'instant' : 'smooth')
  }, [hash, openingHash])
}
