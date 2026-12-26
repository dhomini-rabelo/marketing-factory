const LANGUAGE_NAMES = new Intl.DisplayNames(['pt-BR'], { type: 'language' })

export function formatHomeLanguage(language: string) {
  const [baseLanguage] = language.split('-')

  try {
    return LANGUAGE_NAMES.of(baseLanguage) ?? language
  } catch {
    return language
  }
}
