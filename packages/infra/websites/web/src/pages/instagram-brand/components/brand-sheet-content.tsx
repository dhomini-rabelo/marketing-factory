import { useEffect } from 'react'
import { BrandSheet } from '@/pages/instagram-brand/components/brand-sheet'
import { useBrandSheet } from '@/pages/instagram-brand/hooks/use-brand-sheet'

const NOTICE_CLASS_NAME = 'rounded-3 bg-card p-4 text-[13.5px] shadow-1'

export function BrandSheetContent() {
  const { state, actions } = useBrandSheet()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [state.competitorId])

  if (state.isNotFound) {
    return (
      <p className={NOTICE_CLASS_NAME}>
        Não há ficha para “{state.competitorId}”: a marca não está entre os concorrentes deste projeto.
      </p>
    )
  }
  if (state.sheet) return <BrandSheet sheet={state.sheet} />
  if (state.isLoading) return <p role="status">Carregando a ficha…</p>
  if (state.hasNoCollection) {
    return <p className={NOTICE_CLASS_NAME}>Este projeto ainda não tem coleta do Instagram.</p>
  }
  if (state.isError) {
    return (
      <div role="alert" className={NOTICE_CLASS_NAME}>
        <p className="font-semibold text-attention">Não foi possível carregar a ficha.</p>
        <button type="button" className="mt-2 font-bold text-brand" onClick={() => actions.retry()}>
          Tentar de novo
        </button>
      </div>
    )
  }
  return null
}
