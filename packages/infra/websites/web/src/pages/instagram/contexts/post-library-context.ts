import { createContext, useContext } from 'react'
import type { InstagramLibrary } from '@/api/models/instagram'

type PostLibraryContextValue = {
  collectionId: string
  library: InstagramLibrary
}

export const PostLibraryContext = createContext<PostLibraryContextValue | null>(null)

export function usePostLibrary(): PostLibraryContextValue {
  const value = useContext(PostLibraryContext)
  if (!value) throw new Error('usePostLibrary must be used inside the post library')
  return value
}
