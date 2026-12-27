import {
  keepLatestReading,
  keepReasonsOfEmptyFields,
  mergeMeasuredFields,
} from '@domain/competitor-analysis/application/utils/merge-measured-fields'
import { readMeasuredCreatorFields } from '@domain/competitor-analysis/application/validation/instagram-creator'
import type {
  InstagramCreator,
  InstagramCreatorConnection,
  InstagramCreatorFollowers,
  InstagramCreatorFoundThrough,
} from '@domain/competitor-analysis/enterprise/entities/instagram-creator'

export function mergeInstagramCreator(
  stored: InstagramCreator | null,
  incoming: InstagramCreator,
): { creator: InstagramCreator; conflictingFields: string[] } {
  const { creator, conflictingFields } = completeCreator(stored ?? incoming, incoming)
  const notMeasured = keepReasonsOfEmptyFields({
    fields: readMeasuredCreatorFields(creator),
    storedReasons: stored?.notMeasured ?? {},
    incomingReasons: incoming.notMeasured,
  })

  return { creator: { ...creator, notMeasured }, conflictingFields }
}

function completeCreator(stored: InstagramCreator, incoming: InstagramCreator) {
  const profile = mergeMeasuredFields({
    stored: readProfile(stored),
    incoming: readProfile(incoming),
  })
  const followers = keepLatestReading(
    readFollowersReading(stored.followers),
    readFollowersReading(incoming.followers),
  )
  const creator: InstagramCreator = {
    ...stored,
    ...profile.merged,
    followers: followers.value,
    foundThrough: addNewItems({
      stored: stored.foundThrough,
      incoming: incoming.foundThrough,
      readKey: readFoundThroughKey,
    }),
    connections: joinConnections(stored.connections, incoming.connections),
  }

  return { creator, conflictingFields: profile.conflictingFields }
}

function readProfile(creator: InstagramCreator) {
  const {
    language,
    accountType,
    area,
    areaDetail,
    audience,
    profileUnavailable,
    hasPartnershipNotice,
  } = creator

  return {
    language,
    accountType,
    area,
    areaDetail,
    audience,
    profileUnavailable,
    hasPartnershipNotice,
  }
}

function readFollowersReading(followers: InstagramCreatorFollowers | null) {
  return { value: followers, readAt: followers?.readAt ?? null }
}

function joinConnections(
  stored: InstagramCreatorConnection[] | null,
  incoming: InstagramCreatorConnection[] | null,
): InstagramCreatorConnection[] | null {
  if (!stored && !incoming) {
    return null
  }

  return addNewItems({
    stored: stored ?? [],
    incoming: incoming ?? [],
    readKey: readConnectionKey,
  })
}

function addNewItems<Item>(input: {
  stored: Item[]
  incoming: Item[]
  readKey: (item: Item) => string
}): Item[] {
  const items = new Map<string, Item>()

  for (const item of [...input.stored, ...input.incoming]) {
    const key = input.readKey(item)

    items.set(key, items.get(key) ?? item)
  }

  return [...items.values()]
}

function readFoundThroughKey({ kind, source }: InstagramCreatorFoundThrough): string {
  return JSON.stringify([kind, source])
}

function readConnectionKey({ kind, brand, url }: InstagramCreatorConnection): string {
  return JSON.stringify([kind, brand, url])
}
