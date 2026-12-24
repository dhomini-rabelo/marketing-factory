type GeneratedImageInput = {
  prompt: string
  altText: string
}

type ScreenshotInput = {
  name: string
  screen: string
  highlight: string
  altText: string
}

const SCREENSHOT_FOLDER = 'prints-do-post'
const FALLBACK_FILE_NAME = 'captura-do-post'
const IMAGE_NAME_PREFIX_PATTERN = /^imagem\s+\d+\s*:\s*/i
const DIACRITICS_PATTERN = /[\u0300-\u036f]/g
const NON_ALPHANUMERIC_PATTERN = /[^a-z0-9]+/g
const EDGE_DASHES_PATTERN = /^-+|-+$/g

export function toKebabFileName(imageName: string): string {
  const kebab = imageName
    .replace(IMAGE_NAME_PREFIX_PATTERN, '')
    .normalize('NFD')
    .replace(DIACRITICS_PATTERN, '')
    .toLowerCase()
    .replace(NON_ALPHANUMERIC_PATTERN, '-')
    .replace(EDGE_DASHES_PATTERN, '')

  return kebab === '' ? FALLBACK_FILE_NAME : kebab
}

export function buildGeneratorImagePrompt(input: GeneratedImageInput): string {
  return [
    'Você é um gerador de imagens. Crie UMA imagem a partir do prompt abaixo.',
    '',
    'Prompt da imagem:',
    input.prompt,
    '',
    'Regras da imagem:',
    '- Formato 16:9 (paisagem).',
    '- Sem nenhum texto escrito dentro da imagem: sem letras, números, legendas, logos ou marcas d\'água.',
    '- Sem logo de marca de terceiros e sem rosto de pessoa real conhecida.',
    '',
    'Junto com a imagem, responda com estes dois itens:',
    `1. Texto alternativo em português para a imagem (o texto atual é: "${input.altText}"). Confira se ele descreve o que você gerou e, se não descrever, devolva uma versão melhor. Uma frase, sem começar com "imagem de" nem "foto de".`,
    '2. Nome de arquivo sugerido em kebab-case, sem acento, com a extensão .png (por exemplo, mesa-de-trabalho-organizada.png).',
  ].join('\n')
}

export function buildClaudeCodeImagePrompt(input: ScreenshotInput): string {
  const filePath = `${SCREENSHOT_FOLDER}/${toKebabFileName(input.name)}.png`
  const highlightLines = input.highlight === '' ? [] : ['', `O que mostrar no print e o que não pode aparecer nele: ${input.highlight}`]

  return [
    'Você está aberto na pasta de um projeto. Tire um print real de uma tela dele para ilustrar um post de blog.',
    '',
    `Tela a capturar: ${input.screen}`,
    ...highlightLines,
    '',
    'Como fazer:',
    '1. Descubra como rodar o projeto lendo o README, o package.json e o CLAUDE.md.',
    '2. Suba o projeto com dados de teste. NUNCA rode contra produção nem use dado real de cliente, e-mail ou chave.',
    '3. Abra a tela indicada acima e deixe visível o que foi pedido.',
    '4. Tire um print real da tela (Playwright ou a ferramenta que o projeto já tiver). Sem mock e sem desenhar a tela.',
    `5. Salve o print em ${filePath}.`,
    '6. ABRA a imagem salva e confira se ela mostra o que foi pedido e se não vaza dado sensível. Se não bater, ajuste e tire de novo.',
    '7. Desligue tudo o que você subiu (servidores, containers, processos).',
    '',
    'Se não conseguir rodar o projeto ou abrir a tela, diga o motivo em vez de inventar o print.',
    '',
    'Responda com o caminho do arquivo e o texto alternativo em português para a imagem ' +
      `(o texto atual é: "${input.altText}"; confira se descreve o print e melhore se precisar).`,
  ].join('\n')
}
