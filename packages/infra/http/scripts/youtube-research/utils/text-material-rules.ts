export const NAMES_SOMEONE_PATTERN = /@(?!\[removido\])[\p{L}\p{N}_.\-·[]/u

export const STATEMENT_KEY_COLUMNS = ['marca', 'natureza', 'tema', 'afirmacao', 'trecho']

export const STATEMENT_KEY_HASH_LENGTH = 16

export const MIN_COPY_LENGTH = 8

export const MIN_COPIED_WORDS = 5

export const LITERAL_COPY_COLUMNS = ['trecho', 'sinal_trecho']

export const COMMENT_COPY_COLUMNS = [
  'trecho',
  'sinal_trecho',
  'afirmacao',
  'tema',
  'resumo',
  'gancho',
  'publico',
  'motivo_tema',
  'veredito',
  'motivo',
]
