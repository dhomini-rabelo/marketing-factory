import { Link, useParams } from 'react-router'
import { XContent } from '@/pages/x/components/x-content'
import { XNavigationProvider } from '@/pages/x/components/x-navigation-provider'

export function XPage() {
  const { projectId = '' } = useParams()

  return (
    <XNavigationProvider>
      <div className="px-4 pb-10 pt-5 sm:px-9">
        <nav aria-label="Caminho" className="mb-2 text-[13px] text-ink-3">
          <Link to={`/projects/${projectId}`} className="text-ink-2">
            Projeto
          </Link>
          {' / Pesquisa inicial / X'}
        </nav>
        <h1 className="font-brand text-[34px] font-extrabold leading-tight tracking-[-0.025em]">X</h1>
        <XContent />
      </div>
    </XNavigationProvider>
  )
}
