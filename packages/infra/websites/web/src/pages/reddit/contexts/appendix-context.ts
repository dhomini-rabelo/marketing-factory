import { createContext, useContext } from 'react'
import type { useOpenAppendices } from '@/pages/reddit/hooks/use-open-appendices'

export const AppendixContext = createContext<ReturnType<typeof useOpenAppendices> | null>(null)

export function useAppendixContext() {
  const appendices = useContext(AppendixContext)
  if (!appendices) throw new Error('useAppendixContext must be used inside AppendixContext')

  return appendices
}
