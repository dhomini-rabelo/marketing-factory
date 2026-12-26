import type { ProjectSettings } from './project-settings'

export function createBrandBook({ competitors, otherBrands = {} }: ProjectSettings) {
  const displayNames = new Map([
    ...Object.entries(otherBrands),
    ...competitors.map((competitor) => [competitor.key, competitor.name] as const),
  ])
  const lowercaseNames = [...displayNames.values()].filter((name) => name[0] === name[0].toLowerCase())

  function toBrandName(value: string | null) {
    if (!value || value === '(sem marca)') {
      return null
    }

    const name = value.replace(/^outra:/, '').replace(/_/g, ' ')

    return displayNames.get(name) ?? name
  }

  function capitalizeSentence(sentence: string | null) {
    if (!sentence || lowercaseNames.some((name) => sentence.startsWith(name))) {
      return sentence
    }

    return sentence[0].toUpperCase() + sentence.slice(1)
  }

  return { toBrandName, capitalizeSentence }
}

export type BrandBook = ReturnType<typeof createBrandBook>
