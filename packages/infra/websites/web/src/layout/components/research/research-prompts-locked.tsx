import { Link, useParams } from 'react-router'

export function ResearchPromptsLocked({ reason }: { reason: string }) {
  const { projectId = '' } = useParams()

  return (
    <p className="text-[13.5px] font-semibold text-attention">
      {reason}{' '}
      <Link to={`/projects/${projectId}/competitors`} className="underline">
        Ir para Concorrentes
      </Link>
    </p>
  )
}
