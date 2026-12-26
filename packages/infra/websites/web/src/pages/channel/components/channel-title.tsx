import type { ReactNode } from 'react'
import { Link } from 'react-router'

type ChannelTitleProps = {
  projectId: string
  channelName: string
  titleAddon?: ReactNode
}

export function ChannelTitle({ projectId, channelName, titleAddon }: ChannelTitleProps) {
  return (
    <>
      <nav aria-label="Caminho" className="mb-2 text-[13px] text-ink-3">
        <Link to={`/projects/${projectId}`} className="text-ink-2">
          Projeto
        </Link>
        {' / Pesquisa inicial / '}
        {channelName}
      </nav>
      <h1 className="font-brand text-[34px] font-extrabold leading-tight tracking-[-0.025em]">
        {channelName}
        {titleAddon}
      </h1>
    </>
  )
}
