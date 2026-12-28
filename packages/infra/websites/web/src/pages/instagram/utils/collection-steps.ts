import { buildInstagramClaudePrompt } from '@/layout/utils/prompts/build-instagram-claude-prompt'
import { buildInstagramGrokPrompt } from '@/layout/utils/prompts/build-instagram-grok-prompt'
import type { InstagramPromptInput } from '@/layout/utils/prompts/instagram-prompt-text'

export enum StepDestination {
  GROK = 'Grok',
  CLAUDE_CODE = 'Claude Code',
}

export type CollectionStep = {
  number: number
  destination: StepDestination
  title: string
  instruction: string
  summary: string
  delivers: string
  moveOnWhen: string
  carry: string
  buildPrompt: (input: InstagramPromptInput) => string
}

export const COLLECTION_STEPS: CollectionStep[] = [
  {
    number: 1,
    destination: StepDestination.GROK,
    title: 'Ler com a sua conta',
    instruction: 'Cole no Grok.',
    summary: 'Junta posts, marcações e criadores que só aparecem com login.',
    delivers:
      'As contas e as hashtags confirmadas, os links de posts, marcações e hashtags, as visualizações e os criadores de cada tema.',
    moveOnWhen:
      'Nada faltar, ou as 120 páginas do Grok acabarem. Responda "ok" às contas. Ao fim de cada sessão, copie o prompt de novo aqui e cole em uma conversa nova (se o Grok não gravar no app, com os textos já entregues abaixo dele); são até 4 sessões, ou 5 se o Grok parar antes de completar. A quinta serve só para o que faltou.',
    carry:
      'Nada, se o Grok gravar no app. Só se ele não gravar, cole os textos que ele entregar (até 5) no Claude Code, abaixo do prompt da etapa 2.',
    buildPrompt: buildInstagramGrokPrompt,
  },
  {
    number: 2,
    destination: StepDestination.CLAUDE_CODE,
    title: 'Assistir e analisar',
    instruction: 'Cole no Claude Code.',
    summary: 'Pesquisa fora do Instagram, assiste aos vídeos e responde às 27 perguntas.',
    delivers:
      'A pesquisa fora do Instagram, a categoria, os posts, os vídeos assistidos, os criadores e as respostas, com o link de cada conclusão.',
    moveOnWhen:
      'É a última. Pode levar várias conversas: cole o mesmo prompt de novo até ele dizer que nada falta.',
    carry:
      'Nada para colar. O que o app aceita fica gravado na coleta. As respostas, os comentários e o conteúdo das páginas de fora ficam em uma pasta no seu computador, porque o app ainda não os aceita.',
    buildPrompt: buildInstagramClaudePrompt,
  },
]

export const COLLECTION_LIMITS =
  'Limites da coleta: posts dos últimos 6 meses, até 12 por conta, em sete contas; 300 vídeos assistidos; 500 páginas do Instagram sem login; 100 páginas fora dele; 120 páginas no Grok, em 4 sessões de até 30, e mais 1 só para o que faltar se o Grok parar antes de completar.'
