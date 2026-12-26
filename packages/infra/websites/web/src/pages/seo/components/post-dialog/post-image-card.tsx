import { useRef } from 'react'
import { API_URL } from '@/core/config'
import { buildClaudeCodeImagePrompt, buildGeneratorImagePrompt } from '@/layout/utils/prompts/build-image-prompt'
import type { ImageUploadTarget } from '@/layout/utils/prompts/build-image-upload-steps'
import { PostImageCopyButtons, type PostImageCopyAction } from '@/pages/seo/components/post-dialog/post-image-copy-buttons'
import { buildPostImageUrl } from '@/pages/seo/utils/build-post-image-url'
import type { PostImagesOwner } from '@/pages/seo/utils/post-images-owner'
import { readImageSlot } from '@/pages/seo/utils/read-image-slot'
import type { PostImage } from '@/pages/seo/utils/split-post-images'

type PostImageCardProps = {
  image: PostImage
  owner: PostImagesOwner
}

const FIELD_CLASS_NAME = 'text-[13px] text-ink-2'

function buildUploadTarget(owner: PostImagesOwner, slot: number | null): ImageUploadTarget | undefined {
  if (slot === null) return undefined
  return { apiUrl: API_URL, projectId: owner.projectId, date: owner.date, title: owner.title, slot }
}

function buildCopyActions(image: PostImage, upload: ImageUploadTarget | undefined): PostImageCopyAction[] {
  if (image.kind === 'screenshot') {
    return [{ label: 'Copiar prompt Claude Code', text: buildClaudeCodeImagePrompt({ ...image, upload }) }]
  }

  return [
    { label: 'Copiar prompt', text: image.prompt },
    { label: 'Copiar prompt gerador', text: buildGeneratorImagePrompt({ ...image, upload }) },
  ]
}

export function PostImageCard({ image, owner }: PostImageCardProps) {
  const detailsRef = useRef<HTMLDivElement>(null)
  const isScreenshot = image.kind === 'screenshot'
  const slot = readImageSlot(image.name)
  const hasSavedImage = slot !== null && owner.savedImages.some((savedImage) => savedImage.slot === slot)

  return (
    <li>
      <article aria-label={image.name} className="grid gap-2 rounded-2 bg-bg px-3.5 py-3">
        <div className="flex items-center gap-2">
          <h5 className="text-[13.5px] font-bold">{image.name}</h5>
          {isScreenshot && (
            <span className="rounded-1 bg-ink px-2 py-0.5 text-[11px] font-bold text-white">Captura de tela</span>
          )}
        </div>
        {image.placement && (
          <p className={FIELD_CLASS_NAME}>
            <span className="font-semibold">Onde entra: </span>
            {image.placement}
          </p>
        )}
        {image.altText && (
          <p className={FIELD_CLASS_NAME}>
            <span className="font-semibold">Texto alternativo: </span>
            {image.altText}
          </p>
        )}
        {hasSavedImage && (
          <img
            src={buildPostImageUrl({ projectId: owner.projectId, date: owner.date, title: owner.title, slot })}
            alt={image.altText}
            className="w-full rounded-1 border border-line"
          />
        )}
        <div ref={detailsRef} className="grid gap-2">
          {isScreenshot ? (
            <>
              <p className={FIELD_CLASS_NAME}>
                <span className="font-semibold">Tela: </span>
                {image.screen}
              </p>
              {image.highlight && (
                <p className={FIELD_CLASS_NAME}>
                  <span className="font-semibold">Mostrar: </span>
                  {image.highlight}
                </p>
              )}
            </>
          ) : (
            <pre className="whitespace-pre-wrap break-words rounded-1 bg-code-bg px-3 py-2.5 font-mono text-xs text-code-text">
              {image.prompt}
            </pre>
          )}
        </div>
        <PostImageCopyButtons actions={buildCopyActions(image, buildUploadTarget(owner, slot))} selectableRef={detailsRef} />
      </article>
    </li>
  )
}
