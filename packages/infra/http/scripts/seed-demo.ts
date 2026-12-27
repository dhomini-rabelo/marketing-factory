import { DEMO_CHANNEL_ANALYSES, DEMO_COMPETITORS, DemoCompetitor, MARKED_COMPETITOR_NAMES } from './seed-demo-collection'
import { saveInstagramDemo } from './seed-demo-instagram'
import { seedLinkedinPosts } from './seed-demo-linkedin'
import { saveSearchSnapshots } from './seed-demo-search-snapshot'
import { SEO_DEMO_COMPETITORS, SeoVariant, saveSeoRound } from './seed-demo-seo'
import { TiktokVariant, saveTiktokRound } from './seed-demo-tiktok'
import { sendJson } from './send-json'

type DemoDocument = {
  title: string
  description: string
  body: string
}

type DemoProject = {
  name: string
  platform: 'web' | 'mobile' | 'both'
  phase: 'no_customers' | 'finding_market_fit' | 'consolidated'
  description: string
  documents: DemoDocument[]
}

type CreatedProject = {
  id: string
}

type SavedCompetitors = {
  competitors: { id: string; name: string }[]
}

type SeedOptions = {
  extraProjectsCount: number
  collectionProjectName: string | null
  snapshotProjectName: string | null
  approveCompetitors: boolean
  seoVariant: SeoVariant | null
  linkedinPosts: boolean
  tiktokVariant: TiktokVariant | null
  instagramDemo: boolean
}

type SeededProjectIds = {
  collectionProjectId: string | null
  snapshotProjectId: string | null
}

const DEFAULT_API_URL = 'http://127.0.0.1:7341'

const BANCADA_DOCUMENTS: DemoDocument[] = [
  {
    title: 'Features importantes',
    description: 'As 5 funções que fecham venda, com o que o cliente ganha em cada uma',
    body: [
      '### Orçamento em PDF em 2 minutos',
      '',
      'O marceneiro escolhe as peças, a madeira e o acabamento; o sistema soma **material, mão de obra e margem** e gera um PDF com a logo dele, pronto para mandar no WhatsApp.',
      '',
      '#### Por que importa',
      '',
      '- Hoje o orçamento sai em caderno ou planilha e leva **de 1 a 2 dias** (README, seção "Problema").',
      '- Cliente que recebe preço no mesmo dia fecha mais.',
      '',
      '### Estoque que avisa antes de faltar',
      '',
      '- Baixa automática de chapas de MDF quando o pedido entra em produção.',
      '- Alerta quando uma cor de chapa fica abaixo de 3 unidades.',
      '',
      '### Quadro de pedidos da oficina',
      '',
      'Colunas *orçado → aprovado → cortando → montagem → entregue*, visível no celular do chão de fábrica.',
    ].join('\n'),
  },
  {
    title: 'Público e dores',
    description: 'Donos de marcenaria de 2 a 10 pessoas que orçam no caderno',
    body: [
      '### Quem é',
      '',
      'Donos de marcenaria de **2 a 10 pessoas**, que fazem móveis sob medida e orçam no caderno ou em planilha.',
      '',
      '### Dores',
      '',
      '- Orçamento demora de 1 a 2 dias e o cliente some.',
      '- Chapa de MDF acaba no meio do pedido.',
      '- Ninguém sabe em que etapa está cada móvel.',
    ].join('\n'),
  },
  {
    title: 'Proposta de valor',
    description: 'Preço no mesmo dia, sem planilha, com a cara da oficina',
    body: [
      '### Em uma frase',
      '',
      'Preço no mesmo dia, **sem planilha**, com a cara da oficina.',
      '',
      '- O orçamento sai em PDF com a logo do marceneiro.',
      '- O estoque de chapas baixa sozinho.',
    ].join('\n'),
  },
  {
    title: 'Tom de voz',
    description: 'Direto, de oficina, sem termo de software; 6 exemplos de frase',
    body: [
      '### Como falar',
      '',
      'Direto, de oficina, **sem termo de software**.',
      '',
      '- "Orçamento pronto antes do café esfriar."',
      '- "Chapa acabando? A Bancada avisa."',
    ].join('\n'),
  },
  {
    title: 'SEO: palavras e temas',
    description: '“orçamento de marcenaria”, “sistema para marcenaria” e mais 14',
    body: [
      '### Palavras principais',
      '',
      '- orçamento de marcenaria',
      '- sistema para marcenaria',
      '- controle de estoque de MDF',
    ].join('\n'),
  },
  {
    title: 'Concorrentes',
    description: 'Promob, planilhas de Excel e 2 apps de orçamento genéricos',
    body: [
      '### Quem disputa a atenção',
      '',
      '- **Promob**: completo, mas pesado para oficina pequena.',
      '- **Planilhas de Excel**: gratuitas, mas cada marceneiro monta a sua.',
      '- Dois apps de orçamento genéricos, sem estoque de chapas.',
    ].join('\n'),
  },
  {
    title: 'Features de média importância',
    description: 'Agenda de entrega, fotos do móvel pronto, recibo de sinal',
    body: [
      '### Depois do essencial',
      '',
      '- Agenda de entrega.',
      '- Fotos do móvel pronto.',
      '- Recibo de sinal.',
    ].join('\n'),
  },
  {
    title: 'Canais e links',
    description: 'Site, Instagram @bancada.app; TikTok e Facebook não encontrados no repositório',
    body: [
      '### Onde a Bancada aparece',
      '',
      '- Instagram: @bancada.app',
      '- TikTok e Facebook: não encontrados no repositório.',
    ].join('\n'),
  },
]

const DEMO_PROJECTS: DemoProject[] = [
  {
    name: 'Bancada',
    platform: 'web',
    phase: 'finding_market_fit',
    description: 'Pedidos, estoque e orçamento em PDF pelo WhatsApp para marcenarias de até 10 pessoas.',
    documents: BANCADA_DOCUMENTS,
  },
  {
    name: 'Clínica Lume',
    platform: 'mobile',
    phase: 'no_customers',
    description: 'Agenda e lembretes de consulta pelo celular para clínicas pequenas de estética.',
    documents: [],
  },
  {
    name: 'Rota da Feira',
    platform: 'both',
    phase: 'consolidated',
    description: 'Mapa e pedidos antecipados das barracas de feira livre para quem compra e para quem vende.',
    documents: [],
  },
]

function readExtraProjectsCount(args: string[]): number {
  const flagIndex = args.indexOf('--projects')
  if (flagIndex === -1) return 0

  const count = Number(args[flagIndex + 1])
  if (!Number.isInteger(count) || count < 0) {
    throw new Error('--projects espera um número inteiro maior ou igual a zero')
  }
  return count
}

async function createProject(apiUrl: string, project: Omit<DemoProject, 'documents'>) {
  return sendJson<CreatedProject>(apiUrl, 'POST', '/projects', project)
}

async function saveDocuments(apiUrl: string, projectId: string, documents: DemoDocument[]) {
  for (const document of documents) {
    await sendJson(apiUrl, 'PUT', `/projects/${projectId}/documents`, document)
  }
}

function readProjectNameFlag(args: string[], flag: string): string | null {
  const flagIndex = args.indexOf(flag)
  if (flagIndex === -1) return null

  const projectName = args[flagIndex + 1]
  if (!projectName || projectName.startsWith('--')) {
    throw new Error(`${flag} espera o nome de um projeto`)
  }
  return projectName
}

function assertKnownProject(flag: string, projectName: string | null, knownNames: string[]) {
  if (projectName !== null && !knownNames.includes(projectName)) {
    throw new Error(`${flag} recebeu o projeto "${projectName}", que este seed não cria: ${knownNames.join(', ')}`)
  }
}

const SEO_VARIANT_FLAGS: Record<string, SeoVariant> = {
  '--seo-parcial': 'partial',
  '--seo-conta-quebrada': 'brokenSum',
  '--seo-rodadas': 'twoRounds',
}

function readSeoVariant(args: string[]): SeoVariant | null {
  const variants = Object.entries(SEO_VARIANT_FLAGS)
    .filter(([flag]) => args.includes(flag))
    .map(([, variant]) => variant)

  if (variants.length > 1) {
    throw new Error('Use só uma variação de SEO por vez: --seo-parcial, --seo-conta-quebrada ou --seo-rodadas')
  }
  if (variants.length === 1) return variants[0]
  return args.includes('--seo') ? 'complete' : null
}

const TIKTOK_VARIANT_FLAGS: Record<string, TiktokVariant> = {
  '--tiktok': 'complete',
  '--tiktok-rodadas': 'twoRounds',
  '--tiktok-parcial': 'partial',
  '--tiktok-bordas': 'edgeCases',
  '--tiktok-paginas': 'pages',
  '--tiktok-paginas-bordas': 'pagesEdge',
}

function readTiktokVariant(args: string[]): TiktokVariant | null {
  const variants = Object.entries(TIKTOK_VARIANT_FLAGS)
    .filter(([flag]) => args.includes(flag))
    .map(([, variant]) => variant)

  if (variants.length > 1) {
    throw new Error(
      'Use só uma variação de TikTok por vez: --tiktok, --tiktok-rodadas, --tiktok-parcial, --tiktok-bordas, --tiktok-paginas ou --tiktok-paginas-bordas',
    )
  }
  return variants[0] ?? null
}

function readSeedOptions(args: string[]): SeedOptions {
  const options: SeedOptions = {
    extraProjectsCount: readExtraProjectsCount(args),
    collectionProjectName: readProjectNameFlag(args, '--coleta'),
    snapshotProjectName: readProjectNameFlag(args, '--retrato'),
    approveCompetitors: args.includes('--aprovada'),
    seoVariant: readSeoVariant(args),
    linkedinPosts: args.includes('--linkedin-posts'),
    tiktokVariant: readTiktokVariant(args),
    instagramDemo: args.includes('--instagram'),
  }
  if (options.approveCompetitors && options.collectionProjectName === null) {
    throw new Error('--aprovada só vale junto com --coleta')
  }
  if (options.seoVariant !== null && !options.approveCompetitors) {
    throw new Error('--seo só vale junto com --coleta e --aprovada')
  }
  if (options.linkedinPosts && !options.approveCompetitors) {
    throw new Error('--linkedin-posts só vale junto com --coleta e --aprovada')
  }
  if (options.instagramDemo && (options.collectionProjectName === null || !options.approveCompetitors)) {
    throw new Error('--instagram só vale junto com --coleta e --aprovada')
  }
  if (options.linkedinPosts && options.seoVariant !== null) {
    throw new Error('Use --seo ou --linkedin-posts, não os dois')
  }
  if (options.tiktokVariant !== null && !options.approveCompetitors) {
    throw new Error('--tiktok só vale junto com --coleta e --aprovada')
  }
  if (options.tiktokVariant !== null && (options.seoVariant !== null || options.linkedinPosts)) {
    throw new Error('Use --seo, --linkedin-posts ou --tiktok, um por vez')
  }
  return options
}

function listProjectNames(extraProjectsCount: number): string[] {
  const extraNames = Array.from({ length: extraProjectsCount }, (_, index) => extraProjectName(index + 1))
  return [...DEMO_PROJECTS.map((project) => project.name), ...extraNames]
}

function extraProjectName(position: number): string {
  return `Projeto de teste ${position}`
}

async function saveCollection(
  apiUrl: string,
  projectId: string,
  approveCompetitors: boolean,
  competitors: DemoCompetitor[],
  markedCompetitorNames: string[],
) {
  const saved = await sendJson<SavedCompetitors>(apiUrl, 'PUT', `/projects/${projectId}/competitors`, {
    competitors,
  })

  for (const name of markedCompetitorNames) {
    const savedCompetitor = saved.competitors.find((competitor) => competitor.name === name)
    await sendJson(apiUrl, 'PATCH', `/projects/${projectId}/competitors/${encodeURIComponent(savedCompetitor?.id ?? name)}`, {
      incorrect: true,
    })
  }

  if (approveCompetitors) {
    await sendJson(apiUrl, 'PUT', `/projects/${projectId}/competitors-approval`, { approved: true })
  }

  for (const { channel, ...analysis } of DEMO_CHANNEL_ANALYSES) {
    await sendJson(apiUrl, 'PUT', `/projects/${projectId}/channels/${channel}`, analysis)
  }
}

function usesResearchCompetitors({ seoVariant, tiktokVariant, instagramDemo }: SeedOptions): boolean {
  return seoVariant !== null || tiktokVariant !== null || instagramDemo
}

function listCollectionCompetitors(options: SeedOptions): DemoCompetitor[] {
  return usesResearchCompetitors(options) ? SEO_DEMO_COMPETITORS : DEMO_COMPETITORS
}

async function seedDemo(apiUrl: string, options: SeedOptions): Promise<SeededProjectIds> {
  const knownNames = listProjectNames(options.extraProjectsCount)
  assertKnownProject('--coleta', options.collectionProjectName, knownNames)
  assertKnownProject('--retrato', options.snapshotProjectName, knownNames)

  const projectIdsByName = new Map<string, string>()

  for (const { documents, ...project } of DEMO_PROJECTS) {
    const created = await createProject(apiUrl, project)
    projectIdsByName.set(project.name, created.id)
    await saveDocuments(apiUrl, created.id, documents)
  }

  for (let position = 1; position <= options.extraProjectsCount; position += 1) {
    const created = await createProject(apiUrl, {
      name: extraProjectName(position),
      platform: 'web',
      phase: 'no_customers',
      description: `Projeto extra ${position} para testar a lista longa da barra lateral.`,
    })
    projectIdsByName.set(extraProjectName(position), created.id)
  }

  const collectionProjectId = await seedCollectionProject(apiUrl, options, projectIdsByName)
  const snapshotProjectId = await seedSnapshotProject(apiUrl, options, projectIdsByName)

  return { collectionProjectId, snapshotProjectId }
}

async function seedCollectionProject(
  apiUrl: string,
  options: SeedOptions,
  projectIdsByName: Map<string, string>,
): Promise<string | null> {
  if (options.collectionProjectName === null) return null

  const projectId = projectIdsByName.get(options.collectionProjectName) as string
  const markedNames = usesResearchCompetitors(options) ? [] : MARKED_COMPETITOR_NAMES
  await saveCollection(apiUrl, projectId, options.approveCompetitors, listCollectionCompetitors(options), markedNames)
  if (options.instagramDemo) {
    await saveInstagramDemo(apiUrl, projectId)
  }
  if (options.seoVariant !== null) {
    await saveSeoRound(apiUrl, projectId, options.seoVariant)
  }
  if (options.linkedinPosts) {
    await seedLinkedinPosts(apiUrl, {
      projectId,
      synthesisOnlyProjectId: projectIdsByName.get('Clínica Lume') as string,
    })
  }
  if (options.tiktokVariant !== null) {
    await saveTiktokRound(apiUrl, projectId, options.tiktokVariant)
  }
  return projectId
}

async function seedSnapshotProject(
  apiUrl: string,
  options: SeedOptions,
  projectIdsByName: Map<string, string>,
): Promise<string | null> {
  if (options.snapshotProjectName === null) return null

  const projectId = projectIdsByName.get(options.snapshotProjectName) as string
  await saveSearchSnapshots(apiUrl, projectId)
  return projectId
}

const apiUrl = process.env.API_URL || DEFAULT_API_URL
const options = readSeedOptions(process.argv.slice(2))

seedDemo(apiUrl, options)
  .then(({ collectionProjectId, snapshotProjectId }) => {
    const total = DEMO_PROJECTS.length + options.extraProjectsCount
    console.log(`${total} projetos criados em ${apiUrl}`)
    if (options.collectionProjectName !== null) {
      const approval = options.approveCompetitors ? 'aprovada' : 'aguardando aprovação'
      const competitorsCount = listCollectionCompetitors(options).length
      console.log(`Coleta gravada em ${options.collectionProjectName}: ${competitorsCount} concorrentes (${approval}) e ${DEMO_CHANNEL_ANALYSES.length} canais`)
    }
    if (options.linkedinPosts) {
      console.log(`Posts do LinkedIn gravados em ${options.collectionProjectName}: 5 concorrentes e síntese`)
    }
    if (options.instagramDemo) {
      console.log(`Coleta do Instagram gravada: projectId ${collectionProjectId}, tela em /projects/${collectionProjectId}/channels/instagram`)
    }
    if (options.seoVariant !== null) {
      console.log(`SEO gravado (${options.seoVariant}): projectId ${collectionProjectId}, tela em /projects/${collectionProjectId}/channels/seo`)
    }
    if (options.tiktokVariant !== null) {
      console.log(`TikTok gravado (${options.tiktokVariant}): projectId ${collectionProjectId}, tela em /projects/${collectionProjectId}/channels/tiktok`)
    }
    if (options.snapshotProjectName !== null) {
      console.log(`Retratos do Google gravados em ${options.snapshotProjectName}: projectId ${snapshotProjectId}, tela em /projects/${snapshotProjectId}/search-performance`)
    }
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
