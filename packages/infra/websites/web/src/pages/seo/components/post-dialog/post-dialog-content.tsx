import { MarkdownContent } from '@/layout/components/common/markdown-content/markdown-content'
import { splitPostFrontMatter } from '@/pages/seo/utils/split-post-front-matter'

type PostDialogContentProps = {
  text: string
}

export function PostDialogContent({ text }: PostDialogContentProps) {
  const { body, metaDescription } = splitPostFrontMatter(text)

  return (
    <div className="grid gap-4">
      {metaDescription && (
        <section aria-label="Descrição para o Google" className="grid gap-1 rounded-2 bg-bg px-3.5 py-2.5">
          <h4 className="text-[12px] font-bold text-ink-3">Descrição para o Google</h4>
          <p className="text-[13.5px] text-ink-2">{metaDescription}</p>
        </section>
      )}
      <MarkdownContent body={body} />
    </div>
  )
}
