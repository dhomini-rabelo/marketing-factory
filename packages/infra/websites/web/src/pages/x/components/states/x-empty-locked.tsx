import { Link, useParams } from 'react-router'
import { XEmptySteps } from '@/pages/x/components/states/x-empty-steps'

export function XEmptyLocked() {
  const { projectId = '' } = useParams()

  return (
    <div className="grid gap-3 rounded-3 border border-dashed border-[#c2c2bf] bg-[#f4f4f2] p-5">
      <p role="status" className="text-[13.5px] font-semibold text-attention">
        Aprove a lista de concorrentes antes de coletar o X.{' '}
        <Link to={`/projects/${projectId}/competitors`} className="underline">
          Ir para Concorrentes
        </Link>
      </p>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <XEmptySteps />
        <button
          type="button"
          disabled
          className="w-full cursor-not-allowed rounded-2 bg-[#d9d9d6] p-[11px] text-sm font-bold text-ink-3 sm:w-60"
        >
          Aprove a lista para liberar
        </button>
      </div>
    </div>
  )
}
