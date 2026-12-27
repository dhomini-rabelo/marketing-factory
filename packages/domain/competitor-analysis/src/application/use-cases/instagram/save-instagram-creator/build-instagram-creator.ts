import { ID } from '@domain/base'
import type { InstagramCreatorDelivery } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-creator/instagram-creator-delivery'
import type { InstagramCreator } from '@domain/competitor-analysis/enterprise/entities/instagram-creator'

export function buildInstagramCreator(input: {
  collectionId: ID
  handle: string
  delivery: InstagramCreatorDelivery
}): InstagramCreator {
  const { collectionId, handle, delivery } = input
  const followers = delivery.followers
    ? { ...delivery.followers, readAt: new Date(delivery.followers.readAt) }
    : null
  const foundThrough = delivery.foundThrough.map((found) => ({
    ...found,
    foundAt: new Date(found.foundAt),
  }))
  const connections =
    delivery.connections?.map((connection) => ({
      ...connection,
      readAt: new Date(connection.readAt),
    })) ?? null

  return {
    collectionId,
    handle,
    language: delivery.language,
    readAt: new Date(delivery.readAt),
    accountType: delivery.accountType ?? null,
    area: delivery.area ?? null,
    areaDetail: delivery.areaDetail ?? null,
    audience: delivery.audience ?? null,
    profileUnavailable: delivery.profileUnavailable ?? null,
    followers,
    foundThrough,
    connections,
    hasPartnershipNotice: delivery.hasPartnershipNotice ?? null,
    notMeasured: delivery.notMeasured ?? {},
  }
}
