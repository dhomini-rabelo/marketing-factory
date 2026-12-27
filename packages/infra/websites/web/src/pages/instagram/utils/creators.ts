import {
  InstagramCreatorFoundThroughKind,
  InstagramLanguage,
  type InstagramCreator,
} from '@/api/models/instagram'

export enum CreatorGroup {
  LIBRARY = 'library',
  EXTERNAL_LIST = 'external-list',
  OTHER_ORIGIN = 'other-origin',
}

export const MINIMUM_LIBRARY_CREATORS = 3

export const LISTED_LANGUAGES = [InstagramLanguage.PORTUGUESE, InstagramLanguage.ENGLISH]

export function findListSource(creator: InstagramCreator) {
  return creator.foundThrough.find(
    ({ kind }) => kind === InstagramCreatorFoundThroughKind.EXTERNAL_LIST,
  )
}

function readGroup(creator: InstagramCreator): CreatorGroup {
  if (creator.isInLibrary) return CreatorGroup.LIBRARY
  return findListSource(creator) ? CreatorGroup.EXTERNAL_LIST : CreatorGroup.OTHER_ORIGIN
}

type GroupSelection = {
  creators: InstagramCreator[]
  language: InstagramLanguage
  group: CreatorGroup
}

export function selectGroupCreators({ creators, language, group }: GroupSelection) {
  return creators.filter(
    (creator) => creator.language === language && readGroup(creator) === group,
  )
}

export function buildPostUrl(code: string): string {
  return `https://www.instagram.com/p/${code}/`
}

export function findOriginUrl(creator: InstagramCreator): string {
  const origin = creator.foundThrough.find(({ url }) => url !== null)
  const [video] = creator.videos

  return origin?.url ?? (video ? buildPostUrl(video.code) : creator.profileUrl)
}

export function selectLibraryCreatorsByConnection(
  creators: InstagramCreator[],
  language: InstagramLanguage,
) {
  const inLibrary = selectGroupCreators({ creators, language, group: CreatorGroup.LIBRARY })
  const hasConnection = ({ connections }: InstagramCreator) =>
    connections !== null && connections.length > 0

  return {
    connected: inLibrary.filter(hasConnection),
    others: inLibrary.filter((creator) => !hasConnection(creator)),
  }
}
