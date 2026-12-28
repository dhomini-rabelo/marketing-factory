const PLACEHOLDER_API_URL = 'http://127.0.0.1:7341'

const PROJECT_LINE_MARKER =
  'PROJECT_ID: troque pelo id do projeto antes de colar (o id que aparece no endereço do projeto no app). Em todo este texto, `{projeto}` quer dizer `http://127.0.0.1:7341/projects/PROJECT_ID`.'
const API_LINE_MARKER = `A API do app fica em \`${PLACEHOLDER_API_URL}\``

type BuildGrokPromptInput = {
  template: string
  projectId: string
  apiUrl: string
}

function replaceMarker(template: string, marker: string, replacement: string): string {
  if (!template.includes(marker)) {
    throw new Error(`O prompt do Grok mudou: o trecho "${marker.slice(0, 48)}..." não existe mais em prompt-grok.md.`)
  }
  return template.replace(marker, () => replacement)
}

export function buildGrokPrompt({ template, projectId, apiUrl }: BuildGrokPromptInput): string {
  const baseUrl = apiUrl.replace(/\/+$/, '')
  const withProject = replaceMarker(
    template,
    PROJECT_LINE_MARKER,
    `PROJECT_ID: ${projectId}. Em todo este texto, \`{projeto}\` quer dizer \`${baseUrl}/projects/${projectId}\`.`,
  )

  return replaceMarker(withProject, API_LINE_MARKER, `A API do app fica em \`${baseUrl}\``)
}
