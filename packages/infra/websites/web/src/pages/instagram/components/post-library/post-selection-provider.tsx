import { type ReactNode, useState } from 'react'
import { PostSelectionContext } from '@/pages/instagram/contexts/post-selection-context'
import { INITIAL_SELECTION, type PostSelection } from '@/pages/instagram/utils/post-filters'

type PostSelectionProviderProps = {
  collectionId: string
  children: ReactNode
}

export function PostSelectionProvider({ collectionId, children }: PostSelectionProviderProps) {
  const initialState = { collectionId, selection: INITIAL_SELECTION }
  const [state, setState] = useState(initialState)
  const isOtherCollection = state.collectionId !== collectionId

  if (isOtherCollection) setState(initialState)

  const selection = isOtherCollection ? INITIAL_SELECTION : state.selection
  const setSelection = (next: PostSelection) => setState({ collectionId, selection: next })

  return (
    <PostSelectionContext.Provider value={{ selection, setSelection }}>
      {children}
    </PostSelectionContext.Provider>
  )
}
