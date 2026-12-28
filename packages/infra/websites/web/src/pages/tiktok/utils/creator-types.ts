import type { TiktokCreator } from '@/api/models/tiktok-round-data'

export function countCreatorTypes(creators: TiktokCreator[]): { type: string; count: number; example: TiktokCreator }[] {
  const rows = new Map<string, { type: string; count: number; example: TiktokCreator }>()

  creators.forEach((creator) => {
    const row = rows.get(creator.type) ?? { type: creator.type, count: 0, example: creator }
    rows.set(creator.type, { ...row, count: row.count + 1 })
  })

  return [...rows.values()].sort((first, second) => second.count - first.count)
}
