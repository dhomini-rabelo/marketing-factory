import { useState } from 'react'
import type { XRepresentativePost } from '@/api/models/x-competitor'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXFocusKey } from '@/pages/x/hooks/use-x-focus-key'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'

export function useXPersonProof(posts: XRepresentativePost[]) {
  const focusKey = useXFocusKey()
  const { focusRequest } = useXNavigation()
  const isFocusInside = posts.some((post) => buildXPostFocusKey(post.url) === focusKey)
  const [proof, setProof] = useState({ isOpen: isFocusInside, request: focusRequest })

  if (proof.request !== focusRequest) {
    setProof({ isOpen: isFocusInside || proof.isOpen, request: focusRequest })
  }

  function toggleProof() {
    setProof({ isOpen: !proof.isOpen, request: focusRequest })
  }

  return { state: { isOpen: proof.isOpen }, actions: { toggleProof } }
}
