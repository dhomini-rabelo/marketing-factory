export class ImportRefusal extends Error {}

const BUSY_CODE_PREFIX = 'SQLITE_BUSY'

const BUSY_MESSAGE =
  'O banco está em uso por outro processo; nada foi gravado. Feche o app e repita com outro arquivo de backup'

export function describeFailure(error: unknown) {
  if (error instanceof ImportRefusal) {
    return error.message
  }

  if (!(error instanceof Error)) {
    return 'Falha desconhecida'
  }

  const { code } = error as { code?: unknown }

  if (typeof code === 'string' && code.startsWith(BUSY_CODE_PREFIX)) {
    return BUSY_MESSAGE
  }

  const type = typeof code === 'string' ? `${error.name}, ${code}` : error.name

  return `Falha inesperada (${type}); a mensagem não é mostrada`
}
