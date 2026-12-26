import type { ReactNode } from 'react'
import { TextCard } from '@/pages/reddit/components/blocks/text/text-card'
import type { ProseBlock } from '@/pages/reddit/utils/research-view'

type CardSetProps = {
  intro: ProseBlock[]
  outro: ProseBlock[]
  children: ReactNode
}

export function CardSet({ intro, outro, children }: CardSetProps) {
  if (intro.length === 0 && outro.length === 0) return children

  return (
    <div className="grid grid-cols-1 gap-1">
      {intro.length > 0 && <TextCard blocks={intro} className="rounded-b-1" />}
      {children}
      {outro.length > 0 && <TextCard blocks={outro} className="rounded-t-1" />}
    </div>
  )
}
