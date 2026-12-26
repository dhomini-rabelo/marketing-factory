export class InstagramCollectionAlreadyOpenError extends Error {
  constructor(public readonly collectionId: string) {
    super('InstagramCollectionAlreadyOpenError')
  }
}
