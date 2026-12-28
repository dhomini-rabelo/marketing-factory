export const VISIBLE_POSTS = 5

export type SortMode = 'reactions' | 'date'

export const SORT_LABELS: Record<SortMode, string> = {
  reactions: 'Maiores reações',
  date: 'Mais recentes',
}
