import { buildTiktokRoundBody } from '@infra/http/__tests__/utils/tiktok-round-body'

export type BodyPath = (string | number)[]

export function changeBody(path: BodyPath, value: unknown, body: unknown = buildTiktokRoundBody()) {
  const changed = structuredClone(body) as Record<string | number, unknown>
  const parent = path
    .slice(0, -1)
    .reduce((node, segment) => node[segment] as Record<string | number, unknown>, changed)

  parent[path[path.length - 1]] = value

  return changed
}
