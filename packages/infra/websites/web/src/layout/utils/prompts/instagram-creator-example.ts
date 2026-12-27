export function buildInstagramCreatorExample({ readDate }: { readDate: string }) {
  const videoUrl = 'https://www.instagram.com/reel/CODIGO-DE-EXEMPLO/'
  const readAt = `${readDate}T10:10:00-03:00`

  return {
    readAt,
    language: 'pt',
    accountType: 'creator',
    area: 'productivity',
    areaDetail: 'rotina e organização no trabalho',
    audience: 'quem trabalha em equipe e faz muitas reuniões',
    profileUnavailable: null,
    followers: {
      value: 12000,
      asPublished: '12 mil',
      readAt,
      sourceUrl: 'https://example.com/creators',
      dateOnSource: null,
      isInstagramOnly: true,
    },
    foundThrough: [{ kind: 'hashtag', source: 'atadereuniao', url: videoUrl, foundAt: readAt }],
    connections: [{ kind: 'tag', brand: 'Marca de Exemplo', url: videoUrl, readAt }],
    hasPartnershipNotice: null,
    notMeasured: {
      profileUnavailable: 'o perfil não foi aberto',
      hasPartnershipNotice: 'o aviso de parceria só aparece com login',
    },
  }
}
