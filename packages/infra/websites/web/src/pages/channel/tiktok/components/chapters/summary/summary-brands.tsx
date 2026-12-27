import { TiktokAccountConfirmation } from '@/api/models/tiktok-round-data'
import { SummaryProfileTable } from '@/pages/channel/tiktok/components/chapters/summary/summary-profile-table'
import { FindingLine } from '@/pages/channel/tiktok/components/shared/finding-line'
import { ReadNote } from '@/pages/channel/tiktok/components/shared/read-note'
import type { BrandReading } from '@/pages/channel/tiktok/utils/brand-readings'
import {
  describePeriod,
  UNCONFIRMED_ACCOUNT,
} from '@/pages/channel/tiktok/utils/describe-readings'
import { joinNames } from '@/pages/channel/tiktok/utils/number-format'

const RECENT_WEEKS = 12
const STEADY_WEEKS = 10

type WeeklyPresence = { brand: string; weeks: number }

function nameBrand({ brand, profile }: BrandReading): string {
  return profile?.confirmation === TiktokAccountConfirmation.UNCONFIRMED
    ? `${brand} (${UNCONFIRMED_ACCOUNT})`
    : brand
}

function listWeeklyPresences(brands: BrandReading[]): WeeklyPresence[] {
  return brands.flatMap((reading) => {
    const weeks = reading.measured?.rhythm.weeksWithPost ?? null

    return weeks === null ? [] : [{ brand: nameBrand(reading), weeks }]
  })
}

function describeSteadiness(brands: BrandReading[]): string {
  const presences = listWeeklyPresences(brands)

  if (presences.length === 0) return `Nenhuma marca teve as últimas ${RECENT_WEEKS} semanas lidas.`

  if (presences.length === 1) {
    const [{ brand, weeks }] = presences

    return `A ${brand} postou em ${weeks} das últimas ${RECENT_WEEKS} semanas. É a única com o período lido.`
  }

  const base =
    presences.length === brands.length
      ? `Das ${brands.length} marcas`
      : `Das ${presences.length} marcas com o período lido`
  const steady = presences.filter(({ weeks }) => weeks >= STEADY_WEEKS).map(({ brand }) => brand)
  const period = `em quase toda semana das últimas ${RECENT_WEEKS}.`

  if (steady.length === 0) return `${base}, nenhuma postou ${period}`
  if (steady.length === 1) return `${base}, só a ${steady[0]} postou ${period}`

  return `${base}, ${joinNames(steady)} postaram ${period}`
}

function describeSharedPeriod(brands: BrandReading[]): string {
  const [window] = brands.flatMap(({ measured }) => (measured ? [measured.rhythm.last84Days] : []))

  return window ? ` 84 dias: ${describePeriod(window)}.` : ''
}

export function SummaryBrands({ brands }: { brands: BrandReading[] }) {
  if (brands.length === 0) {
    return <p className="text-[12.5px] italic text-attention">não coletado: nenhum perfil de marca salvo</p>
  }

  const readDays = brands.flatMap(({ measured }) => (measured ? [measured.reading.readDay] : []))
  const hasDifferentReadDays = new Set(readDays).size > 1

  return (
    <>
      <FindingLine>{describeSteadiness(brands)}</FindingLine>
      <SummaryProfileTable brands={brands} showsReadPeriod={hasDifferentReadDays} />
      <p className="text-[12.5px] text-ink-2">
        <b className="text-ink">Mediana</b> é o vídeo do meio: metade dos vídeos teve mais
        visualizações e metade teve menos.
      </p>
      <ReadNote readDays={readDays}>
        só os vídeos que a página carregou (coluna “Amostra lida”). Zero posts quer dizer zero nessa
        amostra. As contagens param na véspera da leitura.{!hasDifferentReadDays && describeSharedPeriod(brands)}
      </ReadNote>
    </>
  )
}
