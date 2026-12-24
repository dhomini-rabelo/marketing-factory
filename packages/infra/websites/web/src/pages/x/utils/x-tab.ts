export enum XTabKind {
  OVERVIEW = 'overview',
  COMPETITOR = 'competitor',
  CREATORS = 'creators',
}

export type XTab =
  | { kind: XTabKind.OVERVIEW | XTabKind.CREATORS; name: null }
  | { kind: XTabKind.COMPETITOR; name: string }

export const X_OVERVIEW_TAB: XTab = { kind: XTabKind.OVERVIEW, name: null }

export const X_CREATORS_TAB: XTab = { kind: XTabKind.CREATORS, name: null }

export function buildXCompetitorTab(name: string): XTab {
  return { kind: XTabKind.COMPETITOR, name }
}

export function isSameXTab(first: XTab, second: XTab): boolean {
  return first.kind === second.kind && first.name === second.name
}
