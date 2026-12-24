import { MarkdownContent } from '@/layout/components/common/markdown-content/markdown-content'
import { PostImagesPanel } from '@/pages/seo/components/post-dialog/post-images-panel'
import { splitPostFrontMatter } from '@/pages/seo/utils/split-post-front-matter'
import type { PostImagesOwner } from '@/pages/seo/utils/post-images-owner'
import { splitPostImages } from '@/pages/seo/utils/split-post-images'

type PostDialogContentProps = {
  text: string
  owner: PostImagesOwner
}

export function PostDialogContent({ text, owner }: PostDialogContentProps) {
  const { body: bodyWithImages, metaDescription } = splitPostFrontMatter(text)
  const { body, images } = splitPostImages(bodyWithImages)

  return (
    <div className="grid gap-4">
      {metaDescription && (
        <section aria-label="Descrição para o Google" className="grid gap-1 rounded-2 bg-bg px-3.5 py-2.5">
          <h4 className="text-[12px] font-bold text-ink-3">Descrição para o Google</h4>
          <p className="text-[13.5px] text-ink-2">{metaDescription}</p>
        </section>
      )}
      <MarkdownContent body={body} />
      {images.length > 0 && <PostImagesPanel images={images} owner={owner} />}
    </div>
  )
}
