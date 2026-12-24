import type { XCreator, XCreatorType } from '@/api/models/x-round-document'

export const X_CREATORS_LIST_FOCUS_KEY = 'creators:list'
export const X_OTHER_TOOLS = 'Outras'
export const X_NO_SYNTHESIS = 'As conclusões entram quando a coleta terminar'

export type XCreatorsFilter = {
  type: XCreatorType
  tool: string
}

export function buildXCreatorFocusKey(handle: string): string {
  return `creator:${toHandleReference(handle)}`
}

export function findXCreator(creators: XCreator[], handle: string): XCreator | undefined {
  const reference = toHandleReference(handle)

  return creators.find((creator) => toHandleReference(creator.handle) === reference)
}

export function listXCreatorTools(creator: XCreator, competitorNames: string[]): string[] {
  const names = new Map(competitorNames.map((name) => [toNameReference(name), name]))
  const tools = creator.videos
    .flatMap((video) => video.tools)
    .map((tool) => names.get(toNameReference(tool)) ?? X_OTHER_TOOLS)

  return [...new Set(tools)]
}

export function matchesXCreatorFilter(
  creator: XCreator,
  filter: XCreatorsFilter,
  competitorNames: string[],
): boolean {
  const tools = listXCreatorTools(creator, competitorNames)

  return creator.type === filter.type && tools.includes(filter.tool)
}

function toHandleReference(handle: string): string {
  return handle.trim().replace(/^@/, '').toLowerCase()
}

function toNameReference(name: string): string {
  return name.trim().toLowerCase()
}
