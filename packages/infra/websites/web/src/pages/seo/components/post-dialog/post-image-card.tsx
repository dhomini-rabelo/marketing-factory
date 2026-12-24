import { useRef } from 'react'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'
import type { PostImage } from '@/pages/seo/utils/split-post-images'

type PostImageCardProps = {
  image: PostImage
}

export function PostImageCard({ image }: PostImageCardProps) {
  const promptRef = useRef<HTMLPreElement>(null)

  return (
    <li>
      <article aria-label={image.name} className="grid gap-2 rounded-2 bg-bg px-3.5 py-3">
        <h5 className="text-[13.5px] font-bold">{image.name}</h5>
        {image.placement && (
          <p className="text-[13px] text-ink-2">
            <span className="font-semibold">Onde entra: </span>
            {image.placement}
          </p>
        )}
        {image.altText && (
          <p className="text-[13px] text-ink-2">
            <span className="font-semibold">Texto alternativo: </span>
            {image.altText}
          </p>
        )}
        <pre
          ref={promptRef}
          className="whitespace-pre-wrap break-words rounded-1 bg-code-bg px-3 py-2.5 font-mono text-xs text-code-text"
        >
          {image.prompt}
        </pre>
        <div className="w-44 [&>div]:mt-0">
          <CopyButton textToCopy={image.prompt} selectableRef={promptRef} label="Copiar prompt" variant="secondary" />
        </div>
      </article>
    </li>
  )
}
