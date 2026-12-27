import { TiktokAccountConfirmation } from '@/api/models/tiktok-round-data'
import { ValueText } from '@/pages/channel/tiktok/components/shared/value-text'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import type { BrandReading, MeasuredProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import {
  describeMedian,
  describePeriod,
  describeStillness,
  describeUnmeasured,
  describeUnreadWindow,
  UNCONFIRMED_ACCOUNT,
} from '@/pages/channel/tiktok/utils/describe-readings'
import {
  formatCount,
  formatDay,
  formatNumber,
  joinNames,
} from '@/pages/channel/tiktok/utils/number-format'

const COLUMNS = [
  { label: 'Marca', width: 140 },
  { label: 'Seguidores', width: 90 },
  { label: 'Último post', width: 92 },
  { label: 'Em 28 dias', width: 62 },
  { label: 'Em 84 dias', width: 62 },
  { label: 'Por semana', width: 70 },
  { label: 'Mediana de views', width: 80 },
  { label: 'Vídeos de terceiros' },
  { label: 'Amostra lida', width: 100 },
]

const UNMEASURED_COLUMNS = 6

function describeLastPost({ reading, rhythm }: MeasuredProfile): string {
  if (rhythm.lastPost !== null) return formatDay(rhythm.lastPost.day)
  if (reading.hasNoVideos) return 'nenhum vídeo no perfil'

  return describeUnreadWindow(reading)
}

function describeLongWindow({ reading, rhythm }: MeasuredProfile): string {
  const { count } = rhythm.last84Days

  if (count === null) return describeUnreadWindow(reading)

  return count === 0 ? describeStillness(rhythm) : formatNumber(count)
}

function describeSample({ profile, measured }: BrandReading): string {
  const readCount = measured?.reading.posts.length ?? 0

  if (readCount === 0) return 'nenhum vídeo'
  if (profile?.videoTotal === undefined) return formatCount(readCount, 'vídeo', 'vídeos')

  return `${formatNumber(readCount)} de ${formatCount(profile.videoTotal, 'vídeo', 'vídeos')}`
}

function describeMissingPosts(brand: BrandReading): string {
  const unmeasured = describeUnmeasured(brand)
  const reason = unmeasured.includes(':') ? unmeasured : `${unmeasured}: não há dado de postagens`
  const searchedIn = brand.profile?.searchedIn ?? []
  const isNotFound = brand.profile?.confirmation === TiktokAccountConfirmation.NOT_FOUND

  if (!isNotFound || searchedIn.length === 0) return reason

  return `${reason}. Procurado em: ${joinNames(searchedIn)}`
}

function MeasuredCells({ brand, measured }: { brand: BrandReading; measured: MeasuredProfile }) {
  const { reading, rhythm } = measured
  const followers = brand.profile?.followers

  return (
    <>
      <td className="py-2 pr-2">
        {followers === undefined ? 'sem dado' : <ValueText value={followers} />}
      </td>
      <td className="py-2 pr-2">{describeLastPost(measured)}</td>
      <td className="py-2 pr-2 font-bold">
        {rhythm.last28Days.count === null
          ? describeUnreadWindow(reading)
          : formatNumber(rhythm.last28Days.count)}
      </td>
      <td className="py-2 pr-2 font-bold">{describeLongWindow(measured)}</td>
      <td className="py-2 pr-2">
        {rhythm.postsPerWeek === null ? 'sem número' : formatNumber(rhythm.postsPerWeek)}
      </td>
      <td className="py-2 pr-2">{describeMedian(reading.posts.map((dated) => dated.post))}</td>
    </>
  )
}

function ReadPeriod({ measured }: { measured: MeasuredProfile }) {
  return (
    <>
      <span className="block text-[11.5px] text-ink-3">
        lida em {formatDay(measured.reading.readDay)}
      </span>
      <span className="block text-[11.5px] text-ink-3">
        84 dias: {describePeriod(measured.rhythm.last84Days)}
      </span>
    </>
  )
}

type SummaryProfileRowProps = { brand: BrandReading; showsReadPeriod: boolean }

function SummaryProfileRow({ brand, showsReadPeriod }: SummaryProfileRowProps) {
  const { profile, measured } = brand

  return (
    <tr className="border-t border-line align-top">
      <th scope="row" className="py-2 pr-2 text-left">
        <span className="block text-[13.5px] font-bold">{brand.brand}</span>
        {profile?.account && (
          <span className="block text-[11.5px] font-normal text-ink-3">@{profile.account}</span>
        )}
        {profile?.confirmation === TiktokAccountConfirmation.UNCONFIRMED && (
          <span className="block text-[11.5px] font-bold text-ink-2">{UNCONFIRMED_ACCOUNT}</span>
        )}
      </th>
      {measured ? (
        <MeasuredCells brand={brand} measured={measured} />
      ) : (
        <td colSpan={UNMEASURED_COLUMNS} className="py-2 pr-2 font-bold text-ink-2">
          {describeMissingPosts(brand)}
        </td>
      )}
      <td className="py-2 pr-2">não coletado</td>
      <td className="py-2 pr-2">
        {describeSample(brand)}
        {showsReadPeriod && measured && <ReadPeriod measured={measured} />}
      </td>
    </tr>
  )
}

type SummaryProfileTableProps = { brands: BrandReading[]; showsReadPeriod: boolean }

export function SummaryProfileTable({ brands, showsReadPeriod }: SummaryProfileTableProps) {
  const label =
    brands.length === 1 ? 'A marca no TikTok' : `As ${brands.length} marcas no TikTok`

  return (
    <div className="rounded-3 bg-card px-4 pb-1 pt-3 shadow-1">
      <WideTable label={label} columns={COLUMNS}>
        {brands.map((brand) => (
          <SummaryProfileRow key={brand.key} brand={brand} showsReadPeriod={showsReadPeriod} />
        ))}
      </WideTable>
    </div>
  )
}
