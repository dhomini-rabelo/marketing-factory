export type CollectionCompetitor = {
  name: string
  previousPostsCollectedAt?: string | null
}

export type CollectionPathsInput = {
  base: string
  startedAt: string
  existing: string[]
  competitors: CollectionCompetitor[]
  previousAppCollectedAt?: string | null
}

export type CollectionPaths = {
  folder: string
  directory: string
  pages: string
  report: string
  synthesis: string
  competitors: Record<string, string>
  appPosts: Record<string, string>
  previousApp: string | null
  previousPosts: Record<string, string>
}

export function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function dayOf(timestamp: string): string {
  return timestamp.slice(0, 10)
}

function pickFolder(day: string, existing: string[]): string {
  if (!existing.includes(day)) return day
  let suffix = 2
  while (existing.includes(`${day}-${suffix}`)) suffix += 1
  return `${day}-${suffix}`
}

export function buildCollectionPaths(input: CollectionPathsInput): CollectionPaths {
  const base = input.base.replace(/\/+$/, '')
  const folder = pickFolder(dayOf(input.startedAt), input.existing)
  const directory = `${base}/${folder}`
  const competitors: Record<string, string> = {}
  const appPosts: Record<string, string> = {}
  const previousPosts: Record<string, string> = {}
  for (const competitor of input.competitors) {
    const slug = slugify(competitor.name)
    competitors[slug] = `${directory}/concorrentes/${slug}.json`
    appPosts[slug] = `${directory}/app-posts/${slug}.json`
    if (competitor.previousPostsCollectedAt) {
      previousPosts[slug] =
        `${directory}/analise-anterior-posts_${slug}_${dayOf(competitor.previousPostsCollectedAt)}.json`
    }
  }
  return {
    folder,
    directory,
    pages: `${directory}/paginas.json`,
    report: `${directory}/relatorio.md`,
    synthesis: `${directory}/sintese-app.json`,
    competitors,
    appPosts,
    previousApp: input.previousAppCollectedAt
      ? `${directory}/analise-anterior-app_${dayOf(input.previousAppCollectedAt)}.json`
      : null,
    previousPosts,
  }
}
