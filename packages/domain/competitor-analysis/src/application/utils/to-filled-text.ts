export function toFilledText(value: string | null | undefined): string | null {
  return value?.trim() ? value : null
}
