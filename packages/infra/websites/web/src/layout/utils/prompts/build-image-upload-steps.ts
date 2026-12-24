export type ImageUploadTarget = {
  apiUrl: string
  projectId: string
  date: string
  title: string
  slot: number
}

type UploadCommandInput = {
  target: ImageUploadTarget
  filePath: string
  mimeType: string
}

const SHELL_QUOTE = "'"
const ESCAPED_SHELL_QUOTE = `'\\''`
const ENCODED_APOSTROPHE = '%27'

function encodeQueryValue(value: string): string {
  return encodeURIComponent(value).replaceAll(SHELL_QUOTE, ENCODED_APOSTROPHE)
}

export function buildImageEndpointUrl(target: ImageUploadTarget): string {
  const base = `${target.apiUrl}/projects/${target.projectId}/calendar/post-images`
  const query = `date=${encodeQueryValue(target.date)}&title=${encodeQueryValue(target.title)}&slot=${target.slot}`
  return `${base}?${query}`
}

function quoteForShell(value: string): string {
  return `${SHELL_QUOTE}${value.replaceAll(SHELL_QUOTE, ESCAPED_SHELL_QUOTE)}${SHELL_QUOTE}`
}

export function buildUploadCommand(input: UploadCommandInput): string {
  return [
    "curl -sS -w '\\n%{http_code}\\n' -X POST",
    quoteForShell(buildImageEndpointUrl(input.target)),
    `-H ${quoteForShell(`Content-Type: ${input.mimeType}`)}`,
    `--data-binary ${quoteForShell(`@${input.filePath}`)}`,
  ].join(' ')
}

export function buildCheckCommand(target: ImageUploadTarget): string {
  return ["curl -sS -o /dev/null -w '%{http_code} %{content_type}\\n'", quoteForShell(buildImageEndpointUrl(target))].join(' ')
}
