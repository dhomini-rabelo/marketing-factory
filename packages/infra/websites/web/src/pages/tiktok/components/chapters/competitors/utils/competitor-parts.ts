export const COMPETITOR_PARTS = [
  { id: 'concorrentes-tiktok', label: 'No TikTok' },
  { id: 'concorrentes-fichas', label: 'Fichas' },
  { id: 'concorrentes-promessas', label: 'Mapa de promessas' },
  { id: 'concorrentes-brasil', label: 'No Brasil' },
  { id: 'concorrentes-criticas', label: 'Queixas repetidas' },
  { id: 'anuncios-europa', label: 'Anúncios na Europa' },
]

export const BRAND_POST_PARTS = [
  { id: 'concorrentes-linha', label: 'Semana a semana' },
  { id: 'concorrentes-marca', label: 'Marca por marca' },
]

export const COMPETITOR_CHAPTER = {
  note: 'o que fazem no TikTok, o que dizem nos próprios sites e o que os clientes reclamam',
  shortcuts: COMPETITOR_PARTS,
}

export const BRAND_POSTS_CHAPTER = {
  note: 'o que postam, com que frequência e o que mais é visto',
  shortcuts: [...BRAND_POST_PARTS, ...COMPETITOR_PARTS],
}
