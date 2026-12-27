import { FilteredPosts } from '@/pages/instagram/components/post-library/filtered-posts'
import { PostFiltersBar } from '@/pages/instagram/components/post-library/post-filters-bar'
import { ThemeOverview } from '@/pages/instagram/components/post-library/theme-overview'
import { Section } from '@/pages/instagram/components/section'
import { usePostLibrary } from '@/pages/instagram/contexts/post-library-context'
import { usePostSelection } from '@/pages/instagram/contexts/post-selection-context'
import { formatAmount, formatDate } from '@/pages/instagram/utils/format'
import { countLibrary } from '@/pages/instagram/utils/library-counts'
import { isSelectionChanged } from '@/pages/instagram/utils/post-filters'

export function PostLibraryContent() {
  const { library } = usePostLibrary()
  const { selection, setSelection } = usePostSelection()
  const isFiltering = isSelectionChanged(selection)
  const counts = countLibrary(library)
  const readUntil = counts.latestReadAt ? `, lidos até ${formatDate(counts.latestReadAt)}` : ''
  const posts = formatAmount({ value: counts.posts, singular: 'post real', plural: 'posts reais' })
  const note = `${posts} em ${counts.themesWithPosts} de ${counts.themes} temas${readUntil}`

  return (
    <Section title="Acervo de posts por tema" note={note}>
      <p className="flex flex-wrap items-center gap-2 text-[12.5px] text-ink-2">
        <span className="inline-block whitespace-nowrap rounded-full bg-ink px-2 py-0.5 text-[10.5px] font-bold text-card">
          dado real
        </span>
        Cada post tem o link do original. O que não foi lido aparece como “não medido”.
      </p>
      <PostFiltersBar selection={selection} onChange={setSelection} />
      {isFiltering ? <FilteredPosts selection={selection} /> : <ThemeOverview />}
    </Section>
  )
}
