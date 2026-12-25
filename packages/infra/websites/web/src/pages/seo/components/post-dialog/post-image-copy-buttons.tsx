import type { RefObject } from 'react'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'

export type PostImageCopyAction = {
  label: string
  text: string
}

type PostImageCopyButtonsProps = {
  actions: PostImageCopyAction[]
  selectableRef: RefObject<HTMLElement | null>
}

export function PostImageCopyButtons({ actions, selectableRef }: PostImageCopyButtonsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => (
        <div key={action.label} className="w-60 [&>div]:mt-0">
          <CopyButton textToCopy={action.text} selectableRef={selectableRef} label={action.label} variant="secondary" />
        </div>
      ))}
    </div>
  )
}
