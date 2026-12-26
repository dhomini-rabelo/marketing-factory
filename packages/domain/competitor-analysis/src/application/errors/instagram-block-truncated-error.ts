export class InstagramBlockTruncatedError extends Error {
  constructor(
    public readonly declared: number | null,
    public readonly received: number,
  ) {
    super('InstagramBlockTruncatedError')
  }
}
