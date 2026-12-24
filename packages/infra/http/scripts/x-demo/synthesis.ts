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
  const indicator = { kind: 'indicator', key: findIndicatorKey(indicators, firstName) }
  const competitorSignal = { kind: 'signal', source: 'competitor', competitor: firstName, id: firstCompetitor.signals[0].id }
  const creatorSignal = { kind: 'signal', source: 'creators', id: creators.signals[1].id }
  const categorySignal = { kind: 'signal', source: 'category', id: category.signals[2].id }

  return {
    writtenAt,
    conclusions: [
      { title: 'Demonstração curta ganha do anúncio', support: 'Os posts mais fortes mostram o resultado em vídeo.', forUs: 'Abrir pela tela pronta.', limit: 'Dados de exemplo.', evidence: [post(0), indicator] },
      { title: 'Português é pergunta sem resposta clara', support: 'A dúvida aparece nas respostas e na categoria.', forUs: 'Dizer o idioma na primeira linha.', limit: 'Poucas frases na amostra.', evidence: [competitorSignal, categorySignal] },
      { title: 'Lista de ferramentas leva a marca mais longe', support: 'Os vídeos de criadores com mais reação comparam várias.', forUs: 'Ter um clipe de dez segundos para listas.', limit: 'Não mede venda.', evidence: [video(0), video(1)] },
    ],
    promiseGap: 'Quase toda conta promete o resumo pronto e poucas mostram o que acontece depois dele.',
    gaps: [
      { title: 'Mostrar o resumo virando tarefa', why: 'Pedem a integração e quase ninguém demonstra.', strength: 'strong', evidence: [competitorSignal, categorySignal] },
      { title: 'Falar de consentimento sem juridiquês', why: 'O incômodo com o bot aparece sob os vídeos.', strength: 'medium', evidence: [creatorSignal] },
      { title: 'Preço para time pequeno', why: 'A objeção se repete, com prova menor.', strength: 'weak', evidence: [mention] },
    ],
    agenda: [
      { title: 'A reunião acabou, a tarefa já existe', format: 'video', durationSeconds: 40, opening: 'demo', successSignal: 'Passar da mediana de interações da conta.', evidence: [post(0), categorySignal] },
      { title: 'Três decisões que se perderam esta semana', format: 'image', durationSeconds: null, opening: 'situation', successSignal: 'Respostas contando casos parecidos.', evidence: [categorySignal] },
      { title: 'O que dizemos antes de gravar', format: 'text', durationSeconds: null, opening: 'question', successSignal: 'Perguntas sobre privacidade respondidas no fio.', evidence: [creatorSignal] },
      { title: 'Do português falado ao resumo escrito', format: 'video', durationSeconds: 30, opening: 'demo', successSignal: 'Salvos acima do normal da conta.', evidence: [competitorSignal] },
    ],
    scripts: [
      {
        agendaIndex: 0,
        scenes: [
          { startSecond: 0, endSecond: 6, image: 'Chamada sendo encerrada', line: 'Acabou a reunião. Quem anota?' },
          { startSecond: 6, endSecond: 24, image: 'Resumo aparecendo com as decisões', line: 'Ninguém. O resumo já está aqui.' },
          { startSecond: 24, endSecond: 40, image: 'Tarefa criada na ferramenta do time', line: 'E a tarefa já tem dono.' },
        ],
        measure: 'Interações após 7 dias contra a mediana da conta.',
        toCheck: ['Confirmar quais ferramentas recebem a tarefa.'],
      },
      {
        agendaIndex: 3,
        scenes: [
          { startSecond: 0, endSecond: 5, image: 'Pessoa falando em português na chamada', line: 'Falei do meu jeito.' },
          { startSecond: 5, endSecond: 18, image: 'Transcrição ao lado', line: 'Ficou escrito certo.' },
          { startSecond: 18, endSecond: 30, image: 'Resumo pronto', line: 'Com as decisões no topo.' },
        ],
        measure: 'Salvos e respostas sobre idioma.',
        toCheck: ['Testar com sotaques diferentes antes de prometer.'],
      },
    ],
    avoid: [
      { title: 'Anunciar função sem mostrar', reason: 'O anúncio em texto fica abaixo da demonstração.', evidence: [post(1)] },
      { title: 'Entrar na chamada sem avisar', reason: 'É a reclamação mais sensível.', evidence: [creatorSignal] },
    ],
    creatorsToContact: creators.creators.slice(0, 3).map((creator, index) => ({
      handle: creator.handle,
      reason: 'Publicou vídeo sobre a categoria com boa reação.',
      approach: 'Oferecer acesso e pedir uma opinião franca, com aviso de parceria.',
      caution: index === 0 ? 'Não declarou publicidade no vídeo lido; combinar o aviso.' : null,
    })),
    conversations: [
      ...category.requests.slice(0, 2).map((request) => ({
        url: request.url,
        reason: `Pede indicação: ${request.need}.`,
        draftReply: 'Trabalho com isso. Posso te mostrar em dois minutos como fica o resumo de uma reunião sua?',
        caution: 'Dizer que você é da empresa.',
      })),
      { url: firstCompetitor.mentions[4].url, reason: 'Procura alternativa mais barata.', draftReply: 'Qual o tamanho do time? Conto o que cabe e o que não cabe.', caution: null },
    ],
  }
}
