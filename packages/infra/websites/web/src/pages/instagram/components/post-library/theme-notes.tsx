import type { InstagramLibraryPost, InstagramTopicSummary } from '@/api/models/instagram'
import { countOutOfLibrary, describeOutReasons } from '@/pages/instagram/utils/library-counts'
import { describeMissingTimesNormal } from '@/pages/instagram/utils/post-labels'
import { describeCheckedLinks, listMissingLanguages } from '@/pages/instagram/utils/theme-summary'

const NOTE_CLASS = 'pt-1.5 text-[12px] text-ink-3'

type ThemeNotesProps = {
  summary: InstagramTopicSummary
  posts: InstagramLibraryPost[]
}

export function ThemeNotes({ summary, posts }: ThemeNotesProps) {
  const outReasons = describeOutReasons(countOutOfLibrary([summary]))
  const missingTimesNormal = describeMissingTimesNormal(posts)

  return (
    <>
      {listMissingLanguages(summary).map(({ label, checked }) => (
        <p key={label} className={NOTE_CLASS}>
          Nenhum post em {label} neste tema · quantos links em {label} foram conferidos: {checked}
        </p>
      ))}
      <p className={NOTE_CLASS}>{describeCheckedLinks(summary)}</p>
      {outReasons && <p className={NOTE_CLASS}>Fora do acervo neste tema: {outReasons}</p>}
      {missingTimesNormal && <p className={NOTE_CLASS}>{missingTimesNormal}</p>}
    </>
  )
}
