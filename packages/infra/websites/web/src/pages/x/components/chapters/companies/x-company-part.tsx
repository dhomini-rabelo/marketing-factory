import { useState, type ReactNode } from 'react'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { XPartContext } from '@/pages/x/contexts/x-part-context'
import type { XCompanyPartId } from '@/pages/x/utils/x-destination'

type XCompanyPartProps = {
  partId: XCompanyPartId
  label: string
  companyName: string
  children: ReactNode
}

export function XCompanyPart({ partId, label, companyName, children }: XCompanyPartProps) {
  const { focusTarget, focusRequest, selectCompany } = useXNavigation()
  const [isOpen, setIsOpen] = useState(false)
  const [handledRequest, setHandledRequest] = useState<number | null>(null)

  if (handledRequest !== focusRequest) {
    setHandledRequest(focusRequest)

    if (focusTarget?.chapterId === 'companies' && focusTarget.partId === partId) {
      setIsOpen(true)
    }
  }

  function toggle() {
    if (isOpen) {
      selectCompany(companyName)
    }

    setIsOpen(!isOpen)
  }

  return (
    <div id={`x-empresas-${partId}`} className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <button
        type="button"
        aria-expanded={isOpen}
        className="flex items-center justify-between gap-3 rounded-2 bg-card px-4 py-3 text-left font-bold shadow-1 hover:bg-hover"
        onClick={toggle}
      >
        {label}
        <span aria-hidden="true" className="text-ink-3">
          {isOpen ? '−' : '+'}
        </span>
      </button>
      {isOpen && <XPartContext.Provider value={partId}>{children}</XPartContext.Provider>}
    </div>
  )
}
