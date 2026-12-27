import { useRef } from 'react'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'
import { buildResearchScript, PAGES_RESEARCH_SCRIPT } from '@/pages/channel/tiktok/utils/build-research-script'

const DELIVERABLES = [
  'O que cada concorrente posta no TikTok e com que frequência',
  'Quem fala de cada marca, e com que frequência',
  'O que a categoria mostra: buscas, vídeos por dentro, temas e anúncios',
  'Até 3 testes para fazer na sua conta e até 3 criadores para procurar, com motivo e evidência',
  'O que a web conta sobre os concorrentes, os clientes e o mercado',
]

export function StartOffer() {
  const textRef = useRef<HTMLPreElement>(null)
  const text = buildResearchScript(PAGES_RESEARCH_SCRIPT)
  const { countLabel, blocks } = PAGES_RESEARCH_SCRIPT

  return (
    <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 rounded-3 bg-card p-5 shadow-1 max-md:grid-cols-[minmax(0,1fr)]">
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
          <b className="text-ink">{countLabel}</b> em {blocks.length} blocos: 44 páginas do TikTok que você salva e 7 consultas.
        </p>
        <p>Os itens 1 a 24 já mostram o que os concorrentes postam e quem fala deles.</p>
        <p>Roteiro feito para a categoria de reuniões.</p>
        <p>Pode fazer um bloco por dia e entregar ao Claude só os que terminou. A rodada entra como parcial e pode ser completada depois.</p>
        <p>Se uma consulta não abrir, marque “não consegui ver”, com o motivo, e siga para a próxima.</p>
        <pre ref={textRef} className="sr-only">{text}</pre>
        <CopyButton textToCopy={text} selectableRef={textRef} label={`Copiar o roteiro inteiro (${countLabel})`} variant="secondary" />
      </div>
    </div>
  )
}
