const MARKER_PATTERN = /\{\{([A-Z_]+)\}\}/g

type FillPromptTemplateInput = {
  promptName: string
  template: string
  values: Record<string, string>
}

export function fillPromptTemplate({ promptName, template, values }: FillPromptTemplateInput): string {
  const templateMarkers = new Set([...template.matchAll(MARKER_PATTERN)].map((match) => match[1]))
  const missingMarkers = Object.keys(values).filter((marker) => !templateMarkers.has(marker))
  const unknownMarkers = [...templateMarkers].filter((marker) => !Object.hasOwn(values, marker))

  if (missingMarkers.length > 0) {
    throw new Error(`O prompt da ${promptName} mudou: falta o marcador ${missingMarkers.join(', ')}.`)
  }

  if (unknownMarkers.length > 0) {
    throw new Error(`O prompt da ${promptName} tem marcador sem valor: ${unknownMarkers.join(', ')}.`)
  }

  return template.replace(MARKER_PATTERN, (_match, marker: string) => values[marker])
}
