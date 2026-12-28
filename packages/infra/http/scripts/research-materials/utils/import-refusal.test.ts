import { describe, expect, it } from 'vitest'
import { describeFailure, ImportRefusal } from './import-refusal'

describe('describeFailure', () => {
  it('shows the message of a refusal', () => {
    expect(describeFailure(new ImportRefusal('Banco não encontrado'))).toBe('Banco não encontrado')
  })

  it.each([
    ['a plain error', new Error('padeiro inventado'), 'Error'],
    ['a syntax error', new SyntaxError('padeiro inventado'), 'SyntaxError'],
    [
      'an error with a code',
      Object.assign(new TypeError('padeiro inventado'), { code: 'ERR_INVENTED' }),
      'TypeError, ERR_INVENTED',
    ],
  ])('tells only the type of %s', (_, error, type) => {
    expect(describeFailure(error)).toBe(`Falha inesperada (${type}); a mensagem não é mostrada`)
  })

  it.each(['SQLITE_BUSY', 'SQLITE_BUSY_SNAPSHOT'])('says the database is in use on %s', (code) => {
    const error = Object.assign(new Error('padeiro inventado'), { code })

    expect(describeFailure(error)).toBe(
      'O banco está em uso por outro processo; nada foi gravado. Feche o app e repita com outro arquivo de backup',
    )
  })

  it('does not show a thrown value that is not an error', () => {
    expect(describeFailure('padeiro inventado')).toBe('Falha desconhecida')
  })
})
