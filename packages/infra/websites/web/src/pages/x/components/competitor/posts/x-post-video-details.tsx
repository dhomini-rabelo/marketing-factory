import type { XVideo } from '@/api/models/x-competitor'
import { X_NOT_SHOWN } from '@/pages/x/utils/format-x-number'
import { formatXFlag } from '@/pages/x/utils/x-posts'

type XPostVideoDetailsProps = {
  video: XVideo
}

export function XPostVideoDetails({ video }: XPostVideoDetailsProps) {
  return (
    <>
      <p className="font-bold">Cenas</p>
      {video.beats.length === 0 && <p>{X_NOT_SHOWN}</p>}
      <ul aria-label="Cenas" className="grid gap-1">
        {video.beats.map((beat, index) => (
          <li key={index}>
            {beat.second} s: {beat.shows}
          </li>
        ))}
      </ul>
      <p>
        <strong>Produto:</strong> {describeProduct(video)}
      </p>
      <p>Legenda: {formatXFlag(video.captions)}</p>
      <p>Pessoa em cena: {formatXFlag(video.person)}</p>
      <p>
        <strong>Chamada final:</strong> {video.finalCta ?? X_NOT_SHOWN}
      </p>
    </>
  )
}

function describeProduct({ productAppears, productAtSecond }: XVideo): string {
  if (productAppears === null) {
    return X_NOT_SHOWN
  }

  if (!productAppears) {
    return 'não aparece'
  }

  return productAtSecond === null
    ? 'aparece, segundo não mostrado'
    : `aparece aos ${productAtSecond} s`
}
