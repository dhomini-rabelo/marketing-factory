type PostImagesIndicatorProps = {
  count: number
}

export function PostImagesIndicator({ count }: PostImagesIndicatorProps) {
  return (
    <span className="w-fit flex-none whitespace-nowrap rounded-full bg-bg px-2 py-[2px] text-[11.5px] font-bold text-ink-2">
      {count === 1 ? '1 imagem' : `${count} imagens`}
    </span>
  )
}
