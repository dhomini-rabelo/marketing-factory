import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { scrollToSection } from '@/pages/instagram/utils/scroll-to-section'

export function useScrollToHash() {
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) scrollToSection(hash.slice(1))
  }, [hash])
}
