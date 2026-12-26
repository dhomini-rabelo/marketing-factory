import type { XChapterId } from './x-chapters'

export type XCompanyPartId =
  | 'mentions'
  | 'people'
  | 'published'
  | 'moments'
  | 'all-posts'
  | 'searches'

export type XDestination = {
  chapterId: XChapterId
  companyName: string | null
  partId: XCompanyPartId | null
}

export type XFocusTarget = XDestination & { key: string }

export const X_OVERVIEW_DESTINATION: XDestination = {
  chapterId: 'overview',
  companyName: null,
  partId: null,
}

export const X_CREATORS_DESTINATION: XDestination = {
  chapterId: 'creators',
  companyName: null,
  partId: null,
}

export function buildXCompanyDestination(
  companyName: string,
  partId: XCompanyPartId | null = null,
): XDestination {
  return { chapterId: 'companies', companyName, partId }
}

export function isSameXDestination(first: XDestination, second: XDestination): boolean {
  return first.chapterId === second.chapterId && first.companyName === second.companyName
}
