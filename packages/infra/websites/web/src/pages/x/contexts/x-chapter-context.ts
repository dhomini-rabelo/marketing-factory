import { createContext, useContext } from 'react'
import type { XChapterId } from '@/pages/x/utils/x-chapters'

export const XChapterContext = createContext<XChapterId | null>(null)

export function useXChapterId(): XChapterId | null {
  return useContext(XChapterContext)
}
