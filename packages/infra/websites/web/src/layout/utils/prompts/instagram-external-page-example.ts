export function buildInstagramExternalPageExample({ readDate }: { readDate: string }) {
  return {
    url: 'https://example.com/study',
    readAt: `${readDate}T10:15:00-03:00`,
    kind: 'study',
    publisher: 'Instituto de Exemplo',
    unavailableReason: null,
    facts: [
      {
        id: 'F-01',
        statement: 'vídeos alcançam mais gente do que fotos',
        excerpt: 'os vídeos tiveram o dobro do alcance das fotos',
        excerptKind: 'paraphrase',
        figure: '2x',
        sample: '1.000 contas',
        publishedAt: '06/2000',
        market: null,
        isSelfDeclared: false,
        questionIds: ['4.4'],
      },
    ],
    notMeasured: { 'facts.F-01.market': 'a página não diz o país' },
  }
}
