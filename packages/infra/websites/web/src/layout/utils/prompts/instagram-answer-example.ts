interface ExamplePostCodes {
  postCode: string
  otherPostCode: string
}

function noSources() {
  return { posts: [], facts: [], creators: [], profiles: [], comments: [] }
}

export function buildInstagramAnswerExample({ postCode, otherPostCode }: ExamplePostCodes) {
  return {
    state: 'partial',
    answers: [{ market: 'brazil', text: '1 de 2 vídeos abre com pergunta' }],
    shortAnswer: 'há vídeos que abrem com pergunta',
    certainty: { level: 'medium', reason: 'duas fontes concordam' },
    sources: { ...noSources(), posts: [postCode], facts: ['F-01'] },
    counts: [{ id: 'C-1', group: [postCode], total: [postCode, otherPostCode] }],
    patterns: [{ title: 'pergunta', detail: null, postCodes: [postCode], countId: 'C-1' }],
    visuals: [],
    unanswered: [],
  }
}

export function buildInstagramUnansweredExample() {
  return {
    state: 'unanswered',
    answers: [],
    shortAnswer: null,
    certainty: null,
    sources: noSources(),
    counts: [],
    patterns: [],
    visuals: [],
    unanswered: [{ item: 'o que falta saber', reason: 'por que falta', step: 2 }],
  }
}

export function buildInstagramSummaryExample({ postCode }: { postCode: string }) {
  return {
    title: 'título do resumo',
    paragraph: 'o que a pesquisa achou',
    questionIds: ['3.1'],
    findings: [{ title: 'achado', detail: null, postCodes: [postCode], counts: [] }],
  }
}
