import type { XDemoCategoryDocument } from './category'
import type { XDemoCompetitorDocument } from './competitor'
import type { XDemoCreatorsDocument } from './creators'

export type XDemoIndicator = {
  key: string
  value: unknown
}

type SynthesisInput = {
  writtenAt: string
  firstName: string
  firstCompetitor: XDemoCompetitorDocument
  creators: XDemoCreatorsDocument
  category: XDemoCategoryDocument
  indicators: XDemoIndicator[]
}

function findIndicatorKey(indicators: XDemoIndicator[], firstName: string): string {
  const measured = indicators.filter((indicator) => indicator.value !== null)
  const preferred = measured.find((indicator) => indicator.key === `competitor/${encodeURIComponent(firstName)}/medianInteractions`)
  const found = preferred ?? measured[0]

  if (!found) throw new Error('A rodada de exemplo não gerou indicador com valor para citar na síntese.')
  return found.key
}

export function buildSynthesisDocument({ writtenAt, firstName, firstCompetitor, creators, category, indicators }: SynthesisInput) {
  const strongest = [...firstCompetitor.posts].sort((left, right) => right.metrics.likes - left.metrics.likes)
  const post = (index: number) => ({ kind: 'post', url: strongest[index].url })
  const video = (index: number) => ({ kind: 'video', url: creators.creators[index].videos[0].url })
  const mention = { kind: 'mention', url: firstCompetitor.mentions[1].url }
  const personPost = { kind: 'person_post', url: firstCompetitor.representatives[0].posts[0].url }
  const categoryPost = { kind: 'category_post', url: category.posts[0].url }
  const categoryRequest = { kind: 'category_post', url: category.requests[0].url }
  const indicator = { kind: 'indicator', key: findIndicatorKey(indicators, firstName) }
  const competitorSignal = { kind: 'signal', source: 'competitor', competitor: firstName, id: firstCompetitor.signals[0].id }
  const creatorSignal = { kind: 'signal', source: 'creators', id: creators.signals[1].id }
  const categorySignal = { kind: 'signal', source: 'category', id: category.signals[2].id }

  return {
    writtenAt,
    conclusions: [
      { chapter: 'posts', title: 'Demonstração curta ganha do anúncio', support: 'Os posts mais fortes mostram o resultado em vídeo.', certainty: 'medium', certaintyReason: 'Poucas contas lidas.', limit: 'Dados de exemplo.', evidence: [post(0), indicator] },
      { chapter: 'category', title: 'Português é pergunta sem resposta clara', support: 'A dúvida aparece nas respostas e na categoria.', certainty: 'low', certaintyReason: 'Poucas frases na amostra.', limit: 'A busca pode não ter achado respostas.', evidence: [competitorSignal, categorySignal, categoryPost] },
      { chapter: 'creators', title: 'Lista de ferramentas leva a marca mais longe', support: 'Os vídeos de criadores com mais reação comparam várias.', certainty: 'medium', certaintyReason: 'Dois criadores mostram o mesmo.', limit: 'Não mede venda.', evidence: [video(0), video(1)] },
      { chapter: 'mentions', title: 'Preço é a comparação mais comum', support: 'Quem compara ferramentas fala de preço.', certainty: 'medium', certaintyReason: 'Aparece em mais de uma menção.', limit: 'A leitura tem teto.', evidence: [mention] },
      { chapter: 'people', title: 'Quem funda a empresa fala de reunião', support: 'As pessoas contam o que ouvem de clientes.', certainty: 'low', certaintyReason: 'Poucos posts por pessoa.', limit: 'Só uma empresa lida.', evidence: [personPost] },
      { chapter: 'category', title: 'Pedem indicação sem citar marca', support: 'O pedido descreve a tarefa, não a ferramenta.', certainty: 'medium', certaintyReason: 'Pedidos recentes e parecidos.', limit: 'Amostra de um idioma.', evidence: [categoryRequest] },
      { chapter: 'moments', title: 'Lançamento puxa conversa por poucos dias', support: 'O sinal da conta se concentra perto do anúncio.', certainty: 'low', certaintyReason: 'Um momento só.', limit: 'Sem série no tempo.', evidence: [competitorSignal] },
      { chapter: 'gaps', title: 'Quase ninguém mostra o depois do resumo', support: 'Pedem a integração e a demonstração não aparece.', certainty: 'medium', certaintyReason: 'Sinais de duas fontes.', limit: 'A busca tem teto.', evidence: [competitorSignal, categorySignal] },
    ],
    publicQuotes: firstCompetitor.mentions.slice(0, 3).map((item) => item.url),
    promiseGap: 'Quase toda conta promete o resumo pronto e poucas mostram o que acontece depois dele.',
    gaps: [
      { title: 'Mostrar o resumo virando tarefa', why: 'Pedem a integração e quase ninguém demonstra.', strength: 'strong', couldBeWrong: 'Uma conta fora da lista pode já mostrar isso.', evidence: [competitorSignal, categorySignal] },
      { title: 'Falar de consentimento sem juridiquês', why: 'O incômodo com o bot aparece sob os vídeos.', strength: 'medium', couldBeWrong: 'O incômodo pode ser só de quem comenta.', evidence: [creatorSignal] },
      { title: 'Preço para time pequeno', why: 'A objeção se repete, com prova menor.', strength: 'weak', couldBeWrong: 'São poucas menções.', evidence: [mention] },
    ],
    saturated: [
      { title: 'Anunciar função sem mostrar', why: 'O anúncio em texto fica abaixo da demonstração.', evidence: [post(1)] },
      { title: 'Prometer resumo automático', why: 'Quase todas as contas prometem o mesmo.', evidence: [post(0), categoryPost] },
    ],
  }
}
