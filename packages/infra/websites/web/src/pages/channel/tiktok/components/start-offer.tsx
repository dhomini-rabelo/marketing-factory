import { useRef } from 'react'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'
import { buildResearchScript } from '@/pages/channel/tiktok/utils/build-research-script'
import { SCRIPT_BLOCKS } from '@/pages/channel/tiktok/utils/script-blocks'

const DELIVERABLES = [
  'Até 3 testes para fazer na sua conta e até 3 criadores do Brasil para procurar, com motivo e evidência',
  'Os temas mais comuns, o tom, o humor, as dores, as promessas e os formatos vistos, sempre com frases de exemplo',
  'Os anúncios da categoria e um vídeo de cada criador, com a ficha de cada um',
  'Os concorrentes: anúncios vistos na Europa, endereço no TikTok e o que a web conta',
  'O que estudos publicados mediram sobre formato, separado dos anúncios da rodada',
]

export function StartOffer() {
  const textRef = useRef<HTMLPreElement>(null)
  const total = SCRIPT_BLOCKS.reduce((sum, block) => sum + block.queries.length, 0)
  const text = buildResearchScript()

  return (
    <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 rounded-3 bg-card p-5 shadow-1">
      <div className="grid content-start gap-2">
        <h3 className="text-[16px] font-bold">Ao terminar a primeira rodada, você recebe:</h3>
        <ul className="list-disc pl-5 text-[13.5px] leading-relaxed">
          {DELIVERABLES.map((deliverable) => (
            <li key={deliverable}>{deliverable}</li>
          ))}
        </ul>
      </div>
      <div className="grid content-start gap-2 text-[13px] text-ink-2">
        <p>
          <b className="text-ink">{total} consultas</b> feitas por você nas ferramentas do próprio TikTok, em {SCRIPT_BLOCKS.length} blocos.
        </p>
        <p>Roteiro feito para a categoria de reuniões.</p>
        <p>Pode fazer um bloco por dia e entregar ao Claude só os que terminou. A rodada entra como parcial e pode ser completada depois.</p>
        <p>Se uma consulta não abrir, marque “não consegui ver”, com o motivo, e siga para a próxima.</p>
        <pre ref={textRef} className="sr-only">{text}</pre>
        <CopyButton textToCopy={text} selectableRef={textRef} label={`Copiar o roteiro inteiro (${total} consultas)`} variant="primary" />
      </div>
    </div>
  )
}
