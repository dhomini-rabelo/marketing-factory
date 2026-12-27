import { describe, expect, it } from 'vitest'
import { EXAMPLE_COLLECTION_DIRECTORY, readAccentPhrases, readAccents } from './curated-data'
import { createAccentRestorer } from './restore-accents'

describe('createAccentRestorer', () => {
  const accents = createAccentRestorer(
    readAccents(EXAMPLE_COLLECTION_DIRECTORY),
    readAccentPhrases(EXAMPLE_COLLECTION_DIRECTORY),
  )

  it.each([
    ['na Franca ainda nao tem', 'na França ainda não tem'],
    ['se destaca na analise pos-reuniao', 'se destaca na análise pós-reunião'],
    ['titulo levanta duvida, mas', 'título levanta dúvida, mas'],
    ['resenha generica do Tactiq (e golpe? pros e contras)', 'resenha genérica do Tactiq (é golpe? prós e contras)'],
    ['quem esta em cafes', 'quem está em cafés'],
    ['Da para deixar, mas depois da reuniao da para perguntar', 'Dá para deixar, mas depois da reunião dá para perguntar'],
    ['o que nao da para fazer', 'o que não dá para fazer'],
  ])('restores "%s"', (original, restored) => {
    expect(accents.restore(original)).toBe(restored)
  })

  it.each(['pois duvida que seja caro', 'app que analise a aula', 'vai testar esta também', 'elogia e critica', 'da pra usar', 'sai da parede'])(
    'keeps "%s", where the word without accent is right',
    (text) => {
      expect(accents.restore(text)).toBe(text)
    },
  )

  it('keeps a missing text as null', () => {
    expect(accents.restoreOptional(null)).toBeNull()
  })
})
