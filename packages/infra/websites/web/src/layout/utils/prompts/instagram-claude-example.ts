export function buildInstagramClaudeSessionExample({
  collectionStartedAt,
  session,
  firstPage,
}: {
  collectionStartedAt: string
  session: number
  firstPage: number
}) {
  return {
    collectionStartedAt,
    step: 2,
    session,
    readAt: `${collectionStartedAt}T10:00:00-03:00`,
    pages: [
      { number: firstPage, url: 'https://example.com/pricing', place: 'external' },
      {
        number: firstPage + 1,
        url: 'https://www.instagram.com/reel/CODIGO-DE-EXEMPLO/embed/captioned/',
        place: 'instagram',
      },
    ],
    records: [],
    notMeasured: [{ item: 'o que você não leu', reason: 'por que não leu' }],
    notice: null,
    missing: [{ part: 'o que ainda falta ler', reason: 'por que falta' }],
    recordCount: 0,
    end: true,
  }
}

export function buildInstagramPostExample({ readDate }: { readDate: string }) {
  return {
    link: 'https://www.instagram.com/reel/CODIGO-DE-EXEMPLO/',
    readAt: `${readDate}T10:05:00-03:00`,
    account: 'conta_de_exemplo',
    accountType: 'creator',
    language: 'pt',
    publishedAt: '2000-01-01',
    publishedAtSource: 'link-code',
    format: 'video',
    topics: [
      {
        topic: 'minutes-and-summary',
        confirmed: true,
        reason: 'a fala ensina a fazer a ata da reunião',
        origin: 'hashtag',
        source: 'atadereuniao',
      },
    ],
    facts: {
      followers: null,
      publicPageViews: 15400,
      likes: 1200,
      comments: 34,
      durationSeconds: 42.5,
      firstSentence: 'primeira frase falada',
      caption: 'trecho da legenda',
      captionHashtags: ['atadereuniao'],
      mentionedBrands: [],
      screenText: 'texto que aparece na tela',
      whatHappens: 'o que acontece, quem aparece pelo papel, tom, humor e tipo de vídeo',
      ending: 'como termina',
      speechLanguage: 'pt',
      speech: [{ startSeconds: 0, endSeconds: 3, text: 'primeira frase falada' }],
      asksForWordComment: false,
    },
    claudeReading: {
      openingType: 'pergunta',
      opening: 'o que e quem aparece nos 3 primeiros segundos',
      structure: 'desenrolar em 1 ou 2 frases',
      whyItWorked: 'por que pode ter funcionado, com o que foi visto',
      comparedWith: null,
      tone: 'didactic',
      usesHumor: false,
      videoKind: 'demo',
      productMoment: 'before-end',
      whoAppears: 'one-person',
      speechOrText: 'speech-and-text',
      endingType: 'free-trial',
      narrowSubjects: ['ata em português no celular'],
    },
    notMeasured: {
      'facts.followers': 'a página pública não mostrou os seguidores',
      'claudeReading.comparedWith': 'não há outro post da conta para comparar',
    },
  }
}
