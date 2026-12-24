import type { DemoCompetitor } from '../seed-demo-collection'

export type XDemoCompany = DemoCompetitor & {
  handle: string
  domain: string
  baseLikes: number
  followers: number
  representativesCount: number
}

type CompanyInput = Pick<XDemoCompany, 'handle' | 'baseLikes' | 'followers' | 'representativesCount'> & {
  brand: string
  slug: string
  role: DemoCompetitor['role']
}

function buildCompany({ brand, slug, role, ...rest }: CompanyInput): XDemoCompany {
  const domain = `${slug}.example`

  return {
    ...rest,
    name: `${brand} (exemplo)`,
    role,
    domain,
    marketFocus: 'Gravação e resumo de reuniões online (empresa fictícia de exemplo)',
    services: 'Assistente de reunião que grava, transcreve e resume',
    features: 'Gravação, transcrição, resumo automático, integrações',
    audience: 'Times de vendas, produto e atendimento',
    rationale: 'Empresa inventada para demonstrar a tela do X. Não existe no mercado.',
    url: `https://${domain}`,
  }
}

export const X_DEMO_COMPANIES: XDemoCompany[] = [
  buildCompany({ brand: 'Ata Viva', slug: 'ataviva', handle: 'ex_ataviva', role: 'main', baseLikes: 40, followers: 9600, representativesCount: 10 }),
  buildCompany({ brand: 'Reunia', slug: 'reunia', handle: 'ex_reunia', role: 'main', baseLikes: 90, followers: 24800, representativesCount: 3 }),
  buildCompany({ brand: 'Notalia', slug: 'notalia', handle: 'ex_notalia', role: 'main', baseLikes: 160, followers: 51200, representativesCount: 2 }),
  buildCompany({ brand: 'Resumeo', slug: 'resumeo', handle: 'ex_resumeo', role: 'main', baseLikes: 25, followers: 4100, representativesCount: 0 }),
  buildCompany({ brand: 'Pautai', slug: 'pautai', handle: 'ex_pautai', role: 'main', baseLikes: 12, followers: 1300, representativesCount: 3 }),
  buildCompany({ brand: 'Falado', slug: 'falado', handle: 'ex_falado', role: 'secondary', baseLikes: 8, followers: 640, representativesCount: 1 }),
]
