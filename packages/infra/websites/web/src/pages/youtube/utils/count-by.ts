export type CountedKey<Key extends string> = { key: Key; count: number }

export function countBy<Item, Key extends string>(items: Item[], getKey: (item: Item) => Key): CountedKey<Key>[] {
  const counts = new Map<Key, number>()
  for (const item of items) counts.set(getKey(item), (counts.get(getKey(item)) ?? 0) + 1)
  return [...counts].map(([key, count]) => ({ key, count })).sort((first, second) => second.count - first.count)
}
