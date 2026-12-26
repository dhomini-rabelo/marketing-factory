import { describe, expect, it } from 'vitest'
import {
  buildClaudeCodeImagePrompt,
  buildGeneratorImagePrompt,
  toKebabFileName,
} from '@/layout/utils/prompts/build-image-prompt'

describe('buildGeneratorImagePrompt', () => {
  const text = buildGeneratorImagePrompt({
    prompt: 'Flat vector illustration of a calm office desk, 16:9',
    altText: 'Mesa de trabalho organizada',
  })

  it('carries the image prompt verbatim', () => {
    expect(text).toContain('Flat vector illustration of a calm office desk, 16:9')
  })

  it('asks for a 16:9 image with no written text, third party logo or known face', () => {
    expect(text).toContain('Formato 16:9')
    expect(text).toContain('Sem nenhum texto escrito dentro da imagem')
    expect(text).toContain('Sem logo de marca de terceiros e sem rosto de pessoa real conhecida')
  })

  it('asks back for the alternative text, starting from the card one, and a kebab-case file name', () => {
    expect(text).toContain('Texto alternativo em português')
    expect(text).toContain('"Mesa de trabalho organizada"')
    expect(text).toContain('kebab-case')
  })

  it('does not ask to run a project or take a screenshot', () => {
    expect(text).not.toContain('prints-do-post')
    expect(text).not.toContain('Playwright')
  })
})

const UPLOAD = {
  apiUrl: 'http://127.0.0.1:7341',
  projectId: 'p1',
  date: '2026-12-03',
  title: "Como medir o SEO do site d'O Dia",
  slot: 2,
}

describe('buildGeneratorImagePrompt with an upload target', () => {
  const text = buildGeneratorImagePrompt({ prompt: 'A desk, 16:9', altText: 'Mesa', upload: UPLOAD })
  const endpoint = 'http://127.0.0.1:7341/projects/p1/calendar/post-images?date=2026-12-03&title=Como%20medir%20o%20SEO%20do%20site%20d%27O%20Dia&slot=2'

  it('asks the agent to save the image and upload it as the raw body, with host, project, date, title and slot in the URL', () => {
    expect(text).toContain(`-X POST '${endpoint}'`)
    expect(text).toContain("-H 'Content-Type: image/png'")
    expect(text).toContain("--data-binary '@<arquivo>.png'")
    expect(text).not.toContain('--form-string')
  })

  it('url-encodes the title, with the apostrophe as %27 so the single-quoted URL stays valid in the shell', () => {
    expect(text).toContain('title=Como%20medir%20o%20SEO%20do%20site%20d%27O%20Dia')
    expect(text).not.toContain("d'O Dia")
  })

  it('checks the saved image by GET on the same URL and expects 200 and the Content-Type', () => {
    expect(text).toContain(`curl -sS -o /dev/null -w '%{http_code} %{content_type}\\n' '${endpoint}'`)
    expect(text).toContain('Deve responder 200')
    expect(text).toContain('201')
  })

  it('still asks for the alternative text and the file name, and for the status codes', () => {
    expect(text).toContain('Texto alternativo em português')
    expect(text).toContain('3. O código da resposta do envio e o da conferência.')
  })

  it('has no upload step without a target', () => {
    const withoutUpload = buildGeneratorImagePrompt({ prompt: 'A desk, 16:9', altText: 'Mesa' })

    expect(withoutUpload).not.toContain('curl')
  })
})

describe('buildClaudeCodeImagePrompt with an upload target', () => {
  const input = { name: 'Imagem 2: tela do relatório', screen: 'Relatórios', highlight: '', altText: 'Relatório', upload: UPLOAD }
  const text = buildClaudeCodeImagePrompt(input)

  it('uploads the saved print under prints-do-post as an image/png body', () => {
    expect(text).toContain('-X POST \'http://127.0.0.1:7341/projects/p1/calendar/post-images?date=2026-12-03&title=')
    expect(text).toContain("&slot=2'")
    expect(text).toContain("-H 'Content-Type: image/png'")
    expect(text).toContain("--data-binary '@prints-do-post/tela-do-relatorio.png'")
  })

  it('says the address is the marketing app one, checks by GET and keeps shutting down as the last step', () => {
    expect(text).toContain('não o do projeto que você subiu')
    expect(text).toContain('Deve responder "200 image/png"')
    expect(text).toContain('9. Desligue tudo o que você subiu')
  })

  it('has no curl and keeps the shutdown as step 7 without a target', () => {
    const withoutUpload = buildClaudeCodeImagePrompt({ ...input, upload: undefined })

    expect(withoutUpload).not.toContain('curl')
    expect(withoutUpload).toContain('7. Desligue tudo o que você subiu')
  })
})

describe('buildClaudeCodeImagePrompt', () => {
  const input = {
    name: 'Imagem 3: tela do relatório',
    screen: 'Relatórios, aba Resumo (/relatorios)',
    highlight: 'o resumo de uma reunião de teste, sem e-mail de cliente',
    altText: 'Relatório de reunião aberto',
  }
  const text = buildClaudeCodeImagePrompt(input)

  it('names the screen to open and what to show', () => {
    expect(text).toContain('Tela a capturar: Relatórios, aba Resumo (/relatorios)')
    expect(text).toContain('o resumo de uma reunião de teste, sem e-mail de cliente')
  })

  it('omits the show line when the card has no Mostrar', () => {
    const withoutHighlight = buildClaudeCodeImagePrompt({ ...input, highlight: '' })

    expect(withoutHighlight).toContain('Tela a capturar:')
    expect(withoutHighlight).not.toContain('O que mostrar no print')
  })

  it('tells the agent to discover how to run the project and to never use production or real data', () => {
    expect(text).toContain('README, o package.json e o CLAUDE.md')
    expect(text).toContain('dados de teste')
    expect(text).toContain('NUNCA rode contra produção')
  })

  it('asks for a real screenshot saved under prints-do-post with the kebab-case name of the card', () => {
    expect(text).toContain('Sem mock e sem desenhar a tela')
    expect(text).toContain('prints-do-post/tela-do-relatorio.png')
  })

  it('asks to open the saved image to check it, to shut down what was started and to report instead of inventing', () => {
    expect(text).toContain('ABRA a imagem salva')
    expect(text).toContain('não vaza dado sensível')
    expect(text).toContain('Desligue tudo o que você subiu')
    expect(text).toContain('diga o motivo em vez de inventar o print')
  })

  it('asks for the file path and the alternative text in the answer', () => {
    expect(text).toContain('Responda com o caminho do arquivo e o texto alternativo em português')
    expect(text).toContain('"Relatório de reunião aberto"')
  })

  it('does not carry the project path', () => {
    expect(text).not.toMatch(/\/home\/|[A-Z]:\\/)
  })
})

describe('toKebabFileName', () => {
  it('drops the Imagem N prefix, the accents and the symbols', () => {
    expect(toKebabFileName('Imagem 3: Tela do relatório (resumo)')).toBe('tela-do-relatorio-resumo')
  })

  it('falls back to a fixed name when nothing is left', () => {
    expect(toKebabFileName('Imagem 2: ???')).toBe('captura-do-post')
  })
})
