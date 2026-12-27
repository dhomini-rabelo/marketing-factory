import { createContext, useContext } from 'react'
import type { PostSelection } from '@/pages/instagram/utils/post-filters'

type PostSelectionContextValue = {
  selection: PostSelection
  setSelection: (selection: PostSelection) => void
}

export const PostSelectionContext = createContext<PostSelectionContextValue | null>(null)

export function usePostSelection(): PostSelectionContextValue {
  const value = useContext(PostSelectionContext)
  if (!value) throw new Error('usePostSelection must be used inside the post selection provider')
  return value
}
