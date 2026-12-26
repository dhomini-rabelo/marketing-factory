import { createContext, useContext } from 'react'
import type { ResearchScope } from '@/layout/utils/research/research-scope'

export const ResearchScopeContext = createContext<ResearchScope | null>(null)

export function useResearchScope() {
  const scope = useContext(ResearchScopeContext)
  if (!scope) throw new Error('useResearchScope must be used inside a research scope')
  return scope
}
