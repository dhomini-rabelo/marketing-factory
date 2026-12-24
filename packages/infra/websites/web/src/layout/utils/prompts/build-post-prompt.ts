import {
  POST_PROMPT_FILE,
  POST_PROMPT_FINAL_REPORT,
  POST_PROMPT_INTRO,
  POST_PROMPT_MARK_GENERATED_CHECK,
  POST_PROMPT_MARK_GENERATED_HEADING,
  POST_PROMPT_MARK_GENERATED_INTRO,
  POST_PROMPT_PLAN,
  POST_PROMPT_POST,
  POST_PROMPT_READING,
  POST_PROMPT_REVIEW,
  POST_PROMPT_SEO,
  POST_PROMPT_VOICE,
  POST_PROMPT_WEB_RESEARCH,
  POST_PROMPT_WRITING,
} from '@/layout/utils/prompts/post-prompt-text'

type PromptInput = {
  projectId: string
  apiUrl: string
}

function buildMarkGeneratedSection(projectUrl: string): string {
  const command = `curl -sS -X PATCH ${projectUrl}/calendar/post-status -H 'Content-Type: application/json' -d '{"date":"AAAA-MM-DD","title":"<título exato da linha>","generated":true}'`

  return [
    POST_PROMPT_MARK_GENERATED_HEADING,
    POST_PROMPT_MARK_GENERATED_INTRO,
    command,
    POST_PROMPT_MARK_GENERATED_CHECK,
  ].join('\n')
}

function joinSections(sections: string[]): string {
  return sections.join('\n\n')
}

export function buildPostPrompt({ projectId, apiUrl }: PromptInput): string {
  const projectUrl = `${apiUrl}/projects/${projectId}`

  const prompt = joinSections([
    POST_PROMPT_INTRO,
    POST_PROMPT_POST,
    POST_PROMPT_READING,
    POST_PROMPT_VOICE,
    POST_PROMPT_WEB_RESEARCH,
    POST_PROMPT_PLAN,
    POST_PROMPT_WRITING,
    POST_PROMPT_SEO,
    POST_PROMPT_FILE,
    POST_PROMPT_REVIEW,
    POST_PROMPT_FINAL_REPORT,
  ])

  return joinSections([
    prompt
      .replaceAll('{{API}}', apiUrl)
      .replaceAll('{{PROJECT_ID}}', projectId)
      .replaceAll('{{LINHA_DO_CALENDARIO}}', ''),
    buildMarkGeneratedSection(projectUrl),
  ])
}
