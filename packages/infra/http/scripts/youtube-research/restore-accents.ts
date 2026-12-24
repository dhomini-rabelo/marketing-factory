function withCaseOf(word: string, accented: string) {
  if (word.length > 1 && word === word.toUpperCase()) {
    return accented.toUpperCase()
  }

  if (word[0] === word[0].toUpperCase()) {
    return accented[0].toUpperCase() + accented.slice(1)
  }

  return accented
}

export function createAccentRestorer(accents: Record<string, string>) {
  const byWord = new Map(Object.entries(accents))

  function restore(text: string) {
    return text.replace(/[A-Za-zÀ-ÿ]+/g, (word) => {
      const accented = byWord.get(word.toLowerCase())

      return accented ? withCaseOf(word, accented) : word
    })
  }

  function restoreOptional(text: string | null) {
    return text ? restore(text) : null
  }

  return { restore, restoreOptional }
}

export type AccentRestorer = ReturnType<typeof createAccentRestorer>
