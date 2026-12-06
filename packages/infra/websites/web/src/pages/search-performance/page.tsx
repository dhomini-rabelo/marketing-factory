import { Link, useParams } from 'react-router'
import { Snapshot } from '@/pages/search-performance/components/snapshot/snapshot'

export function SearchPerformancePage() {
  const { projectId = '' } = useParams()

  return (
    <div className="px-9 pb-10 pt-5">
      <nav aria-label="Caminho" className="mb-2 text-[13px] text-ink-3">
        <Link to={`/projects/${projectId}`} className="text-ink-2">
          Projeto
        </Link>
        {' / Site no Google'}
      </nav>
      <h1 className="font-brand text-[34px] font-extrabold leading-tight tracking-[-0.025em]">Site no Google</h1>
      <Snapshot />
    </div>
  )
}
