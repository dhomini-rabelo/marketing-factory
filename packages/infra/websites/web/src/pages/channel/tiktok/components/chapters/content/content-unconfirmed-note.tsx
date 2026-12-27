import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { countUnconfirmedInside } from '@/pages/channel/tiktok/utils/inside-videos'

export function ContentUnconfirmedNote() {
  const { round } = useTiktokRound()
  const count = countUnconfirmedInside(round.data)

  if (count === 0) return null

  return (
    <p className="text-[11.5px] italic text-attention">
      {count === 1
        ? '1 vídeo visto por dentro tem país não confirmado e fica fora destas contagens.'
        : `${count} vídeos vistos por dentro têm país não confirmado e ficam fora destas contagens.`}
    </p>
  )
}
