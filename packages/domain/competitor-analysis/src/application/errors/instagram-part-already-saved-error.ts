export class InstagramPartAlreadySavedError extends Error {
  constructor(public readonly fields: string[]) {
    super('InstagramPartAlreadySavedError')
  }
}
