export function normalizeInstagramSubject(subject: string): string {
  return subject.trim().toLowerCase().replace(/\s+/g, ' ')
}
