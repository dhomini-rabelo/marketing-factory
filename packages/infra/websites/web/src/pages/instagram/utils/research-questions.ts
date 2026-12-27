export type ResearchQuestion = {
  id: string
  question: string
  isCentral?: boolean
}

export type ResearchChapter = {
  id: string
  label: string
  questions: ResearchQuestion[]
}

export const RESEARCH_CHAPTERS: ResearchChapter[] = [
  {
    id: 'mercado',
    label: 'Mercado',
    questions: [
      { id: '1.1', question: 'O que muda entre Brasil e exterior?', isCentral: true },
      { id: '1.2', question: 'O que cada marca vende, para quem, por quanto e com que promessa?' },
      { id: '1.3', question: 'O que as pessoas já usam no lugar?' },
      { id: '1.4', question: 'O interesse está crescendo?' },
    ],
  },
  {
    id: 'clientes',
    label: 'Clientes',
    questions: [
      { id: '2.1', question: 'O que leva alguém a procurar a ferramenta, e o que faz desistir?', isCentral: true },
      { id: '2.2', question: 'Que palavras as pessoas usam, e as marcas usam as mesmas?' },
      { id: '2.3', question: 'O que o público comenta nos vídeos da categoria, e parece cliente ou plateia?' },
      { id: '2.4', question: 'Quem usa, quem decide e quem paga?' },
    ],
  },
  {
    id: 'concorrentes',
    label: 'Concorrentes',
    questions: [
      { id: '3.1', question: 'Como cada marca usa o Instagram, e qual é a aposta dela?', isCentral: true },
      { id: '3.2', question: 'O resultado se repete, depende de poucos vídeos ou mudou nos últimos meses?' },
      { id: '3.4', question: 'Que outras marcas e aparelhos disputam essa atenção?' },
      { id: '3.5', question: 'O que marcas de software de fora da categoria fazem no Instagram?' },
    ],
  },
  {
    id: 'canal',
    label: 'Canal',
    questions: [
      {
        id: '4.1',
        question: 'O Instagram já trouxe clientes para software, ou só audiência, e o que deu errado?',
        isCentral: true,
      },
      { id: '4.2', question: 'O que o Instagram distribui, e o que é um resultado normal por formato, ritmo e tamanho?' },
      { id: '4.3', question: 'Que regras e riscos existem ao pagar criadores e usar vozes ou marcas de terceiros?' },
      { id: '4.4', question: 'Quem está no Instagram, e como descobre assuntos de trabalho ali?' },
    ],
  },
  {
    id: 'conteudo',
    label: 'Conteúdo',
    questions: [
      { id: '5.1', question: 'De que assuntos se fala, e quais rendem?', isCentral: true },
      { id: '5.2', question: 'Mostrar o produto ajuda ou atrapalha?', isCentral: true },
      { id: '5.3', question: 'Como os melhores abrem, e o que mais têm de diferente?', isCentral: true },
      { id: '5.4', question: 'O que os posts pedem ao público, e as pessoas atendem?' },
      { id: '5.5', question: 'Com que tom, formato e tipo de vídeo a categoria se comunica, e quem aparece?' },
    ],
  },
  {
    id: 'criadores',
    label: 'Criadores',
    questions: [
      {
        id: '6.1',
        question: 'Que tipo de criador fala dessas ferramentas, e o assunto rende mais ou menos que o normal dele?',
        isCentral: true,
      },
      { id: '6.3', question: 'Como as marcas pagam e se ligam a criadores?' },
      { id: '6.4', question: 'Quem são eles, no Brasil e no exterior, e o que se sabe de cada um?' },
    ],
  },
  {
    id: 'oportunidades',
    label: 'Oportunidades',
    questions: [
      { id: '7.1', question: 'O que as pessoas procuram e quase ninguém responde?', isCentral: true },
      { id: '7.2', question: 'O que já está cheio?' },
      { id: '7.3', question: 'Que público, idioma ou tipo de criador está pouco atendido?' },
    ],
  },
]

export const RESEARCH_QUESTION_COUNT = RESEARCH_CHAPTERS.flatMap((chapter) => chapter.questions).length
