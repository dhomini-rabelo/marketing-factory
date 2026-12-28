import { useState } from 'react'
import { flushSync } from 'react-dom'
import { scrollToSection } from '@/layout/utils/scroll-to-section'
import { SCRIPT_ID } from '@/pages/channel/tiktok/utils/page-parts'

export function useTiktokScript() {
  const [isOpen, setIsOpen] = useState(false)

  function open() {
    flushSync(() => setIsOpen(true))
    scrollToSection(SCRIPT_ID)
  }

  function toggle() {
    setIsOpen(!isOpen)
  }

  return { state: { isOpen }, actions: { open, toggle } }
}
