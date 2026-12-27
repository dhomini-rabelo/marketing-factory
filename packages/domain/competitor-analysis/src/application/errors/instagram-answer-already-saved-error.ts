export class InstagramAnswerAlreadySavedError extends Error {
  constructor(public readonly questionId: string) {
    super('InstagramAnswerAlreadySavedError')
  }
}
