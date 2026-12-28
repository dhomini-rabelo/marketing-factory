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

  it('does not show a thrown value that is not an error', () => {
    expect(describeFailure('padeiro inventado')).toBe('Falha desconhecida')
  })
})
