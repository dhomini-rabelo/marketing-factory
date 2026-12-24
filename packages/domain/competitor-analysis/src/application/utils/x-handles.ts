const EMAIL_OR_MENTION_PATTERN =
  /(@(?<=[\p{L}\p{N}_][.+-]*@)(?<!@[\p{L}\p{N}_.+-]*@)[\p{L}\p{N}_-]+(?:\.[\p{L}\p{N}_-]+)+)|@([\p{L}\p{N}_]+)/gu
const REDACTED_MENTION = '@…'

type XHandleOwners = {
  profile: { handle: string | null }
  representatives: { handle: string }[]
}

export function normalizeXHandle(handle: string): string {
  return handle.trim().replace(/^@+/, '').toLowerCase()
}

export function listXCompetitorHandles(documents: XHandleOwners[]): Set<string> {
  const handles = documents.flatMap((document) => [
    document.profile.handle,
    ...document.representatives.map((representative) => representative.handle),
  ])

  return new Set(handles.filter((handle) => handle !== null).map(normalizeXHandle))
}

export function redactXHandles(text: string, keptHandles: Set<string>): string {
  return text.replace(
    EMAIL_OR_MENTION_PATTERN,
    (match: string, emailDomain: string | undefined, handle: string | undefined) => {
      if (emailDomain || keptHandles.has(normalizeXHandle(handle ?? ''))) {
        return match
      }

      return REDACTED_MENTION
    },
  )
}
