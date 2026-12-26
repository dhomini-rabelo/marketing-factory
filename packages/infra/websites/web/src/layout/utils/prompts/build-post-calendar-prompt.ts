import { POST_CALENDAR_DOCUMENT_TITLE } from '@/layout/utils/prompts/document-titles'
import {
  POST_CALENDAR_PROMPT_BODY_FORMAT,
  POST_CALENDAR_PROMPT_CHANNELS,
  POST_CALENDAR_PROMPT_FINAL_ANSWER,
  POST_CALENDAR_PROMPT_INTRO,
  POST_CALENDAR_PROMPT_MISSING_DATA,
  POST_CALENDAR_PROMPT_NEWS_HOOKS,
  POST_CALENDAR_PROMPT_READING_HEADING,
  POST_CALENDAR_PROMPT_READING_STEPS,
  POST_CALENDAR_PROMPT_REFUSALS,
  POST_CALENDAR_PROMPT_SAFETY,
  POST_CALENDAR_PROMPT_TIPS,
} from '@/layout/utils/prompts/post-calendar-prompt-text'

type PromptInput = {
  projectId: string
  apiUrl: string
}

function buildReadingSection(projectUrl: string): string {
  const documentUrl = `${projectUrl}/documents/{slug}`
  const [project, documents, audience, news, previousCalendar, competitors, round] = POST_CALENDAR_PROMPT_READING_STEPS
  const steps = [
    `${project}: GET ${projectUrl}`,
    `${documents}: GET ${projectUrl}/documents`,
    `${audience}: GET ${documentUrl}, com o slug que veio na lista, pelo título exato`,
    `${news}: GET ${documentUrl}, com o slug que veio na lista, pelo título exato`,
    `${previousCalendar}: GET ${documentUrl}, com o slug que veio na lista, pelo título exato; serve para manter o status "gerado" dos posts que continuam`,
    `${competitors}: GET ${projectUrl}/competitors`,
    `${round}: GET ${projectUrl}/seo/rounds para listar as rodadas e GET ${projectUrl}/seo/rounds/{roundId} com a mais recente`,
  ]

  return [
    POST_CALENDAR_PROMPT_READING_HEADING,
    ...steps.map((step, index) => `${index + 1}. ${step}`),
  ].join('\n')
}

function buildDeliverySection(projectUrl: string): string {
  return [
    '## Como entregar',
    `Grave com PUT ${projectUrl}/documents e o corpo JSON {"title": "${POST_CALENDAR_DOCUMENT_TITLE}", "description": "...", "body": "..."}.`,
    '- description: até 300 caracteres. Uma frase com o mês coberto e quantos posts o calendário tem.',
    '- body: o Markdown do formato acima.',
    'Gravar de novo com o mesmo título substitui o calendário anterior. Monte o JSON com jq ou com um script, nunca à mão, para as aspas e as quebras de linha saírem certas. A resposta 201 quer dizer que criou e a 200, que substituiu.',
  ].join('\n')
}

function joinSections(sections: string[]): string {
  return sections.join('\n\n')
}

export function buildPostCalendarPrompt({ projectId, apiUrl }: PromptInput): string {
  const projectUrl = `${apiUrl}/projects/${projectId}`

  return joinSections([
    POST_CALENDAR_PROMPT_INTRO,
    buildReadingSection(projectUrl),
    POST_CALENDAR_PROMPT_MISSING_DATA,
    POST_CALENDAR_PROMPT_TIPS,
    POST_CALENDAR_PROMPT_CHANNELS,
    POST_CALENDAR_PROMPT_NEWS_HOOKS,
    POST_CALENDAR_PROMPT_BODY_FORMAT,
    buildDeliverySection(projectUrl),
    POST_CALENDAR_PROMPT_REFUSALS,
    POST_CALENDAR_PROMPT_SAFETY,
    POST_CALENDAR_PROMPT_FINAL_ANSWER,
  ])
}
