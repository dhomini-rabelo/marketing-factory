export type ImageUploadTarget = {
  apiUrl: string
  projectId: string
  date: string
  title: string
  slot: number
}

type UploadStepsInput = {
  target: ImageUploadTarget
  filePath: string
  mimeType: string
}

const SHELL_QUOTE = "'"
const ESCAPED_SHELL_QUOTE = `'\\''`

function quoteForShell(value: string): string {
  return `${SHELL_QUOTE}${value.replaceAll(SHELL_QUOTE, ESCAPED_SHELL_QUOTE)}${SHELL_QUOTE}`
}

function buildImagesUrl(target: ImageUploadTarget): string {
  return `${target.apiUrl}/projects/${target.projectId}/calendar/post-images`
}

export function buildUploadCommand(input: UploadStepsInput): string {
  const target = input.target

  return [
    `curl -sS -w '\\n%{http_code}\\n' -X POST ${buildImagesUrl(target)}`,
    `-F ${quoteForShell(`file=@${input.filePath};type=${input.mimeType}`)}`,
    `--form-string ${quoteForShell(`date=${target.date}`)}`,
    `--form-string ${quoteForShell(`title=${target.title}`)}`,
    `--form-string ${quoteForShell(`slot=${target.slot}`)}`,
  ].join(' ')
}

export function buildCheckCommand(target: ImageUploadTarget): string {
  return [
    `curl -sS -G -o /dev/null -w '%{http_code} %{content_type}\\n' ${buildImagesUrl(target)}`,
    `--data-urlencode ${quoteForShell(`date=${target.date}`)}`,
    `--data-urlencode ${quoteForShell(`title=${target.title}`)}`,
    `--data-urlencode ${quoteForShell(`slot=${target.slot}`)}`,
  ].join(' ')
}
