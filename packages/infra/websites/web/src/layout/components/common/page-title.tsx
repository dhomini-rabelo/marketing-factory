import type { ReactNode } from 'react'
import { cn } from '@/layout/utils/styles'

type PageTitleProps = {
  channelName: string
  titleAddon?: ReactNode
  className?: string
}

export function PageTitle({ channelName, titleAddon, className }: PageTitleProps) {
  return (
    <div className={cn('grid gap-3 px-9 pt-5', className)}>
      <p className="text-[13px] text-ink-3">Redes sociais / {channelName}</p>
      <h1 className="font-brand text-[34px] font-extrabold leading-none tracking-[-0.03em]">
        {channelName}
        {titleAddon}
      </h1>
    </div>
  )
}
