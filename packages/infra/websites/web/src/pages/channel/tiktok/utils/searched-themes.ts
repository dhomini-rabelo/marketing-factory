import type { TiktokTheme } from '@/api/models/tiktok-round-data'
import type { Tally, TallyRow } from '@/pages/channel/tiktok/utils/tally-sheets'

export type SearchedTheme = { theme: TiktokTheme; match: TallyRow | null }

export function crossSearchedThemes(searched: TiktokTheme[], tally: Tally): SearchedTheme[] {
  return searched.map((theme) => ({
    theme,
    match: tally.rows.find((row) => row.label === theme.contentTheme) ?? null,
  }))
}
