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
  const strongest = firstCompetitor.posts
    .filter((item) => !item.isReply)
    .sort((left, right) => right.metrics.likes - left.metrics.likes)
  const spontaneous = firstCompetitor.mentions.filter((item) => item.speaker.interest === 'none_declared')
  const post = (index: number) => ({ kind: 'post', url: strongest[index].url })
  const video = (index: number) => ({ kind: 'video', url: creators.creators[index].videos[0].url })
  const mention = (index: number) => ({ kind: 'mention', url: firstCompetitor.mentions[index].url })
  const personPost = (person: number, index: number) => ({
    kind: 'person_post',
    url: firstCompetitor.representatives[person].posts[index].url,
  })
  const categoryPost = (index: number) => ({ kind: 'category_post', url: category.posts[index].url })
  const categoryRequest = (index: number) => ({ kind: 'category_post', url: category.requests[index].url })
  const indicator = { kind: 'indicator', key: findIndicatorKey(indicators, firstName) }
  const competitorSignal = { kind: 'signal', source: 'competitor', competitor: firstName, id: firstCompetitor.signals[0].id }
  const creatorSignal = { kind: 'signal', source: 'creators', id: creators.signals[1].id }
  const categorySignal = { kind: 'signal', source: 'category', id: category.signals[2].id }

  return {
    writtenAt,
    conclusions: [
      { chapter: 'mentions', title: 'Reclamação se concentra em transcrição, queda e cobrança', support: 'As críticas lidas falam de nomes trocados, serviço fora do ar e preço por usuário.', certainty: 'medium', certaintyReason: 'Vários autores sem interesse declarado repetem os três assuntos.', limit: 'Dados de exemplo; a busca tem teto.', evidence: [mention(1), mention(6), mention(10)] },
      { chapter: 'mentions', title: 'Boa parte das comparações é paga', support: 'Várias comparações trazem aviso de publicidade, afiliação ou vínculo com um concorrente.', certainty: 'high', certaintyReason: 'O aviso está escrito no próprio post.', limit: 'Quem não avisa pode ter interesse mesmo assim.', evidence: [mention(0), mention(8), mention(11)] },
      { chapter: 'people', title: 'A CEO é uma voz própria, separada da conta oficial', support: 'Ela fala de preço, falhas e clientes, assuntos que a conta da empresa pouco toca.', certainty: 'medium', certaintyReason: 'Dez posts recentes lidos.', limit: 'Só uma empresa tem tantas pessoas lidas.', evidence: [personPost(0, 0), personPost(0, 2)] },
      { chapter: 'people', title: 'Quem constrói o produto responde pelas falhas', support: 'A explicação da queda saiu de um perfil pessoal, em fio.', certainty: 'low', certaintyReason: 'Um episódio só.', limit: 'Não há série para comparar.', evidence: [personPost(1, 0)] },
      { chapter: 'posts', title: 'Demonstração curta ganha do anúncio', support: 'Os posts mais fortes mostram o resultado em vídeo.', certainty: 'medium', certaintyReason: 'Poucas contas lidas.', limit: 'Dados de exemplo.', evidence: [post(0), indicator] },
      { chapter: 'category', title: 'Português é pergunta sem resposta clara', support: 'A dúvida aparece nas respostas e na categoria.', certainty: 'low', certaintyReason: 'Poucas frases na amostra.', limit: 'A busca pode não ter achado respostas.', evidence: [competitorSignal, categorySignal, categoryPost(0)] },
      { chapter: 'category', title: 'Pedem indicação sem citar marca', support: 'O pedido descreve a tarefa, não a ferramenta.', certainty: 'medium', certaintyReason: 'Pedidos recentes e parecidos.', limit: 'Amostra pequena em cada idioma.', evidence: [categoryRequest(0), categoryRequest(1)] },
      { chapter: 'moments', title: 'Falha do serviço gera conversa por semanas', support: 'Menções sobre a queda continuam aparecendo depois que o serviço voltou.', certainty: 'medium', certaintyReason: 'Três autores ligam a crítica ao mesmo episódio.', limit: 'Sem contagem diária no X.', evidence: [mention(1), mention(10), mention(28)] },
      { chapter: 'creators', title: 'Lista de ferramentas leva a marca mais longe', support: 'Os vídeos de criadores com mais reação comparam várias.', certainty: 'medium', certaintyReason: 'Dois criadores mostram o mesmo.', limit: 'Não mede venda.', evidence: [video(0), video(1)] },
      { chapter: 'gaps', title: 'Quase ninguém mostra o que acontece depois do resumo', support: 'Pedem a integração e a demonstração não aparece.', certainty: 'medium', certaintyReason: 'Sinais de duas fontes.', limit: 'A busca tem teto.', evidence: [competitorSignal, categorySignal] },
    ],
    publicQuotes: ['criticism', 'praise', 'comparison'].flatMap((stance) => {
      const found = spontaneous.find((item) => item.stance === stance)

      return found ? [found.url] : []
    }),
    promiseGap: 'Quase toda conta promete o resumo pronto e poucas mostram o que acontece depois dele.',
    gaps: [
      { title: 'O resumo virando tarefa quase não é mostrado', why: 'Pedem a integração e quase ninguém demonstra.', strength: 'strong', couldBeWrong: 'Uma conta fora da lista pode já mostrar isso.', evidence: [competitorSignal, categorySignal] },
      { title: 'Consentimento quase só aparece em texto jurídico', why: 'O incômodo com o robô na chamada aparece sob os vídeos.', strength: 'medium', couldBeWrong: 'O incômodo pode ser só de quem comenta.', evidence: [creatorSignal, personPost(1, 3)] },
      { title: 'Time pequeno fica sem plano claro', why: 'A objeção de preço se repete, com prova menor.', strength: 'weak', couldBeWrong: 'São poucas menções.', evidence: [mention(6)] },
    ],
    saturated: [
      { title: 'Anunciar função sem mostrar', why: 'O anúncio em texto fica abaixo da demonstração.', evidence: [post(1)] },
      { title: 'Prometer resumo automático', why: 'Quase todas as contas prometem o mesmo.', evidence: [post(0), categoryPost(1)] },
    ],
  }
}
