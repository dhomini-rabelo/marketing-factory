export function selectTiktokRoundId(rounds: { id: string }[], requestedId: string | null): string {
  return requestedId || rounds[0]!.id
}
