function withCaseOf(word: string, accented: string) {
  if (word.length > 1 && word === word.toUpperCase()) {
    return accented.toUpperCase()
  }

  if (word[0] === word[0].toUpperCase()) {
    return accented[0].toUpperCase() + accented.slice(1)
  }

  return accented
}

function escapePattern(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function createAccentRestorer(accents: Record<string, string>, phrases: Record<string, string>) {
  const byWord = new Map(Object.entries(accents))
  const byPhrase = Object.entries(phrases).map(([phrase, accented]) => ({
    pattern: new RegExp(`(?<![A-Za-zÀ-ÿ])${escapePattern(phrase)}(?![A-Za-zÀ-ÿ])`, 'g'),
    accented,
  }))

  function restoreWords(text: string) {
    return text.replace(/[A-Za-zÀ-ÿ]+/g, (word) => {
      const accented = byWord.get(word.toLowerCase())

      return accented ? withCaseOf(word, accented) : word
    })
  }

  function restore(text: string) {
    return byPhrase.reduce(
      (restored, phrase) => restored.replace(phrase.pattern, phrase.accented),
      restoreWords(text),
    )
  }

  function restoreOptional(text: string | null) {
    return text ? restore(text) : null
  }

  return { restore, restoreOptional }
}

export type AccentRestorer = ReturnType<typeof createAccentRestorer>
