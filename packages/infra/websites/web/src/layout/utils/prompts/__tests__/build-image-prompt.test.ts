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
