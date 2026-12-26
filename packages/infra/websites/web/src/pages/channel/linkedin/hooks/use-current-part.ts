import { useEffect, useState } from 'react'

const ACTIVATION_OFFSET = 96
const BOTTOM_TOLERANCE = 8

function findCurrentPart(partIds: string[]): string {
  const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - BOTTOM_TOLERANCE
  if (isAtBottom) return partIds[partIds.length - 1]

  const passed = partIds.filter((partId) => {
    const part = document.getElementById(partId)
    return part && part.getBoundingClientRect().top <= ACTIVATION_OFFSET
  })
  return passed[passed.length - 1] ?? partIds[0]
}

export function useCurrentPart(partIds: string[]): string {
  const [currentId, setCurrentId] = useState(partIds[0])
  const joinedIds = partIds.join('|')

  useEffect(() => {
    const update = () => setCurrentId(findCurrentPart(joinedIds.split('|')))
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [joinedIds])

  return currentId
}
