import { Link, useParams } from 'react-router'
import { SeoStartSteps } from '@/pages/seo/components/seo-start/seo-start-steps'

export function SeoStartLocked() {
  const { projectId = '' } = useParams()

  return (
    <div className="grid gap-3 rounded-3 border border-dashed border-[#c2c2bf] bg-[#f4f4f2] p-5">
      <p role="status" className="text-[13.5px] font-semibold text-attention">
        Aprove a lista de concorrentes antes de coletar o SEO.{' '}
        <Link to={`/projects/${projectId}/competitors`} className="underline">
          Ir para Concorrentes
        </Link>
      </p>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <SeoStartSteps />
        <button
          type="button"
          disabled
          className="w-60 cursor-not-allowed rounded-2 bg-[#d9d9d6] p-[11px] text-sm font-bold text-ink-3"
        >
          Aprove a lista para liberar
        </button>
      </div>
    </div>
  )
}
