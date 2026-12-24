import type { YoutubeCreator, YoutubeCreatorType, YoutubeLanguage } from '@/api/models/youtube-research'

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

export const LANGUAGE_LABELS: Record<YoutubeLanguage, string> = {
  pt: 'português',
  en: 'inglês',
  other: 'outro idioma',
}

export const FIT_LABELS: Record<NonNullable<YoutubeCreator['fit']>, string> = {
  3: 'encaixe muito bom',
  2: 'bom encaixe',
  1: 'encaixe fraco',
  0: 'sem encaixe',
}
