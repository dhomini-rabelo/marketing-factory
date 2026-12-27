import type { TiktokCompetitorSheet, TiktokWebPage } from '@/api/models/tiktok-round-data'
import { describeDate } from '@/pages/channel/tiktok/utils/round-values'

export function listOpenedDomains(pages: TiktokWebPage[]): string[] {
  const addresses = listOpenedAddresses(pages).map((url) => new URL(url))
  const domains = unique(addresses.map(readDomain))

  return domains.map((domain) => {
    const paths = addresses.filter((address) => readDomain(address) === domain).map((address) => address.pathname)

    return `${domain} (${unique(paths).join(', ')})`
  })
}

export function describeReadingDates(pages: TiktokWebPage[], sheets: TiktokCompetitorSheet[]): string | null {
  const addresses = listOpenedAddresses(pages)
  const evidences = sheets.flatMap((sheet) => [
    ...sheet.promise,
    ...sheet.audience,
    ...sheet.portuguese,
    ...sheet.prices,
    ...sheet.proofs,
    ...sheet.praises,
    ...sheet.complaints,
    ...sheet.acquisition,
  ])
  const dates = unique(
    evidences.filter((evidence) => addresses.includes(evidence.url)).map((evidence) => evidence.readAt),
  ).sort()

  if (dates.length === 0) return null

  if (dates.length === 1) return `Lidas em ${describeDate(dates[0])}.`

  return `Lidas entre ${describeDate(dates[0])} e ${describeDate(dates[dates.length - 1])}.`
}

function listOpenedAddresses(pages: TiktokWebPage[]): string[] {
  return pages.filter((page) => page.opened && page.competitor && URL.canParse(page.url)).map((page) => page.url)
}

function readDomain(address: URL): string {
  return address.hostname.replace(/^www\./, '')
}

function unique(values: string[]): string[] {
  return [...new Set(values)]
}
