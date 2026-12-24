import type { XScript } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'

type XScriptRowProps = {
  script: XScript
  title: string
}

export function XScriptRow({ script, title }: XScriptRowProps) {
  return (
    <XDetails summary={<span className="font-semibold">{title}</span>}>
      <ol aria-label={`Cenas: ${title}`} className="grid gap-1.5 [overflow-wrap:anywhere]">
        {script.scenes.map((scene) => (
          <li key={scene.startSecond}>
            <span className="font-semibold">
              {scene.startSecond}–{scene.endSecond} s
            </span>{' '}
            · Imagem: {scene.image} · Fala: {scene.line}
          </li>
        ))}
      </ol>
      <p>Medir: {script.measure}</p>
      {script.toCheck.length > 0 && (
        <div>
          <p className="font-semibold">Confira antes de gravar</p>
          <ul className="list-disc pl-5">
            {script.toCheck.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </XDetails>
  )
}
