import { type XRepresentativePost, type XVideo, XVideoWatched } from '@/api/models/x-competitor'
import { X_OPENING_LABELS } from '@/pages/x/utils/x-labels'
import { X_ABOUT_LABELS, X_PERSON_POST_SOURCE_LABELS } from '@/pages/x/utils/x-people'

type XPersonPostDetailProps = {
  post: XRepresentativePost
}

const WATCHED_LABELS: Record<XVideoWatched, string> = {
  [XVideoWatched.FULL]: 'assistido inteiro',
  [XVideoWatched.PARTIAL]: 'assistido em parte',
  [XVideoWatched.NOT_WATCHED]: 'não assistido',
}

export function XPersonPostDetail({ post }: XPersonPostDetailProps) {
  return (
    <dl className="grid gap-1">
      {listFields(post).map(([label, value]) => (
        <div key={label}>
          <dt className="inline font-bold">{label}: </dt>
          <dd className="inline">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function listFields(post: XRepresentativePost): [string, string][] {
  const fields: [string, string | null][] = [
    ['Tradução', post.textPt],
    ['Fala de', post.about && X_ABOUT_LABELS[post.about]],
    ['Tema', post.theme],
    ['Abertura', post.opening && X_OPENING_LABELS[post.opening]],
    ['Fio', post.isThread === null ? null : toYesNo(post.isThread)],
    ['Achado em', post.source && X_PERSON_POST_SOURCE_LABELS[post.source]],
    ...(post.video ? listVideoFields(post.video) : []),
    ['Por que rendeu', post.whyItWorked ?? 'não registrado'],
    ['Post aberto pela coleta', post.opened === null ? null : toYesNo(post.opened)],
    ['Respostas lidas', post.repliesRead === null ? null : String(post.repliesRead)],
  ]

  return fields.filter((field): field is [string, string] => Boolean(field[1]))
}

function listVideoFields(video: XVideo): [string, string | null][] {
  return [
    ['Vídeo', WATCHED_LABELS[video.watched]],
    ['Primeira cena', video.firstScene],
    ['Primeira fala', video.firstLine],
    [
      'Roteiro',
      video.beats.map((beat) => `${beat.second}s ${beat.shows}`).join(' · ') || null,
    ],
    [
      'Produto aparece',
      video.productAppears === null ? null : toYesNo(video.productAppears),
    ],
    [
      'Produto aparece no segundo',
      video.productAtSecond === null ? null : String(video.productAtSecond),
    ],
    ['Legenda', video.captions === null ? null : toYesNo(video.captions)],
    ['Pessoa em cena', video.person === null ? null : toYesNo(video.person)],
    ['Chamada final', video.finalCta],
  ]
}

function toYesNo(value: boolean): string {
  return value ? 'sim' : 'não'
}
