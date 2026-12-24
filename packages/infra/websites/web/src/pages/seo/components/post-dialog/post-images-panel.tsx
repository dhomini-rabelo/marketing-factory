import { PostImageCard } from '@/pages/seo/components/post-dialog/post-image-card'
import type { PostImagesOwner } from '@/pages/seo/utils/post-images-owner'
import type { PostImage } from '@/pages/seo/utils/split-post-images'

type PostImagesPanelProps = {
  images: PostImage[]
  owner: PostImagesOwner
}

export function PostImagesPanel({ images, owner }: PostImagesPanelProps) {
  return (
    <section aria-label="Imagens do post" className="grid gap-3 border-t border-line pt-4">
      <h4 className="text-[15px] font-bold">Imagens do post</h4>
      <ul className="grid gap-3">
        {images.map((image) => (
          <PostImageCard key={image.name} image={image} owner={owner} />
        ))}
      </ul>
    </section>
  )
}
