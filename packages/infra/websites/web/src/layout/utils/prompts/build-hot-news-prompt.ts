import { HOT_NEWS_DOCUMENT_TITLE } from '@/layout/utils/prompts/document-titles'
import {
  HOT_NEWS_PROMPT_BODY_FORMAT,
  HOT_NEWS_PROMPT_DEDUP,
  HOT_NEWS_PROMPT_DISCARD,
  HOT_NEWS_PROMPT_EMPTY_LIST,
  HOT_NEWS_PROMPT_FIELDS,
  HOT_NEWS_PROMPT_FINAL_ANSWER,
  HOT_NEWS_PROMPT_INTRO,
  HOT_NEWS_PROMPT_MISSING_DATA,
  HOT_NEWS_PROMPT_NO_API,
  HOT_NEWS_PROMPT_READING_HEADING,
  HOT_NEWS_PROMPT_READING_NOTE,
  HOT_NEWS_PROMPT_READING_STEPS,
  HOT_NEWS_PROMPT_REFUSALS,
  HOT_NEWS_PROMPT_SAFETY,
  HOT_NEWS_PROMPT_VERIFICATION,
  HOT_NEWS_PROMPT_WEB_ACCESS,
  HOT_NEWS_PROMPT_WINDOW,
} from '@/layout/utils/prompts/hot-news-prompt-text'

type PromptInput = {
  projectId: string
  apiUrl: string
}

function buildProjectSection(projectUrl: string): string {
  const documentUrl = `${projectUrl}/documents/{slug}`
  const [project, documents, features] = HOT_NEWS_PROMPT_READING_STEPS

  return [
    '## Projeto',
    'Nada do projeto vem escrito neste prompt: leia na hora de rodar, para a lista nunca estar velha.',
    HOT_NEWS_PROMPT_READING_HEADING,
    `1. ${project}: GET ${projectUrl}`,
    `2. ${documents}: GET ${projectUrl}/documents`,
    `3. ${features}: GET ${documentUrl}, com o slug que veio na lista, pelo título exato`,
    HOT_NEWS_PROMPT_READING_NOTE,
  ].join('\n')
}

function buildDeliverySection(projectUrl: string): string {
  return [
    '## Como entregar',
    `Grave com PUT ${projectUrl}/documents e o corpo JSON {"title": "${HOT_NEWS_DOCUMENT_TITLE}", "description": "...", "body": "..."}, com Content-Type: application/json.`,
    '- description: até 300 caracteres. Uma frase com a data da pesquisa e quantas notícias a lista tem.',
    '- body: o Markdown do formato acima.',
    'Gravar de novo com o mesmo título substitui a lista anterior. Monte o JSON compacto com jq ou com um script, nunca à mão, para as aspas e as quebras de linha saírem certas. A resposta 201 quer dizer que criou e a 200, que substituiu.',
  ].join('\n')
}

function joinSections(sections: string[]): string {
  return sections.join('\n\n')
}

export function buildHotNewsPrompt({ projectId, apiUrl }: PromptInput): string {
  const projectUrl = `${apiUrl}/projects/${projectId}`

  return joinSections([
    HOT_NEWS_PROMPT_INTRO,
    buildProjectSection(projectUrl),
    HOT_NEWS_PROMPT_MISSING_DATA,
    HOT_NEWS_PROMPT_WEB_ACCESS,
    HOT_NEWS_PROMPT_WINDOW,
    HOT_NEWS_PROMPT_FIELDS,
    HOT_NEWS_PROMPT_VERIFICATION,
    HOT_NEWS_PROMPT_DISCARD,
    HOT_NEWS_PROMPT_DEDUP,
    HOT_NEWS_PROMPT_BODY_FORMAT,
    HOT_NEWS_PROMPT_EMPTY_LIST,
    buildDeliverySection(projectUrl),
    HOT_NEWS_PROMPT_REFUSALS,
    HOT_NEWS_PROMPT_NO_API,
    HOT_NEWS_PROMPT_SAFETY,
    HOT_NEWS_PROMPT_FINAL_ANSWER,
  ])
}
