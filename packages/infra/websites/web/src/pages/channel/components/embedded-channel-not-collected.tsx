import { Link } from 'react-router'

type EmbeddedChannelNotCollectedProps = {
  projectId: string
}

export function EmbeddedChannelNotCollected({ projectId }: EmbeddedChannelNotCollectedProps) {
  return (
    <div className="rounded-2 bg-card px-5 py-4 shadow-1">
      <p className="text-base text-ink-2">Este canal ainda não foi coletado.</p>
      <p className="mt-1.5 text-sm text-ink-2">
        O prompt da pesquisa inicial está em{' '}
        <Link to={`/projects/${projectId}/competitors`} className="font-semibold underline">
          Concorrentes
        </Link>
        .
      </p>
      <Link
        to={`/projects/${projectId}`}
        className="mt-4 inline-block rounded-2 bg-bg px-3.5 py-2 text-sm font-semibold shadow-1"
      >
        Voltar ao projeto
      </Link>
    </div>
  )
}
