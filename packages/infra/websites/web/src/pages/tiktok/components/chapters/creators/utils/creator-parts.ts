export const CREATORS_CHAPTER = {
  note: 'quem publica, quanto se paga e quem a web cita',
  shortcuts: [
    { id: 'criadores-reais', label: 'Criadores reais' },
    { id: 'criadores-faltando', label: 'O que falta confirmar' },
    { id: 'criadores-pagamentos', label: 'Quanto se paga' },
    { id: 'criadores-web', label: 'Citados na web' },
    { id: 'criadores-perfis', label: 'Perfis' },
    { id: 'criadores-tipos', label: 'Tipos' },
  ],
}

export function describeBrandUgcChapter(hasRepeatPart: boolean) {
  return {
    note: 'quem faz vídeo sobre as marcas',
    shortcuts: [
      { id: 'criadores-ugc', label: 'UGC por marca' },
      { id: 'criadores-frequencia', label: 'Vídeos por mês' },
      ...(hasRepeatPart ? [{ id: 'criadores-repetem', label: 'Quem repete' }] : []),
      { id: 'criadores-ritmo', label: 'Criadores com ritmo' },
      { id: 'criadores-fora', label: 'Lido fora do TikTok' },
    ],
  }
}
