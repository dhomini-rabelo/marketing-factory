import type { MouseEvent } from 'react'
import { scrollToSection } from '@/layout/utils/scroll-to-section'

type UnansweredLinkProps = {
  openCount: number
}

export function UnansweredLink({ openCount }: UnansweredLinkProps) {
  function handleClick(event: MouseEvent) {
    event.preventDefault()
    scrollToSection('cobertura')
  }

  return (
    <a href="#cobertura" onClick={handleClick} className="flex items-center gap-1 whitespace-nowrap">
      <b className="text-ink">{openCount}</b> sem resposta
    </a>
  )
}
