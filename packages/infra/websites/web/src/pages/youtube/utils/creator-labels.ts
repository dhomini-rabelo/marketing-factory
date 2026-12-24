import type { YoutubeCreatorType } from '@/api/models/youtube-research'

export const CREATOR_TYPE_LABELS: Record<YoutubeCreatorType, string> = {
  general_tutorials: 'Tutoriais gerais',
  ai_automation: 'IA e automação',
  software_reviews: 'Resenhas de programas',
  technology: 'Tecnologia em geral',
  productivity: 'Produtividade',
  education: 'Educação',
  niche_professional: 'Nicho profissional',
  business_sales: 'Negócios e vendas',
  project_management: 'Gestão de projetos',
  other: 'Outros',
}
