import { RESEARCH_CHAPTERS } from '@/pages/instagram/utils/research-questions'

export type ResearchSection = {
  id: string
  label: string
}

export const FINDINGS_SECTION: ResearchSection = { id: 'achados', label: 'Achados' }

export const STEPS_SECTION: ResearchSection = { id: 'etapas', label: 'Etapas' }

export const LIBRARY_SECTION: ResearchSection = { id: 'acervo', label: 'Acervo' }

export const SUMMARY_SECTION: ResearchSection = { id: 'resumo', label: 'Resumo' }

export const RESEARCH_SECTIONS: ResearchSection[] = [
  STEPS_SECTION,
  LIBRARY_SECTION,
  SUMMARY_SECTION,
  ...RESEARCH_CHAPTERS,
]

export const RESEARCH_SECTIONS_WITH_FINDINGS: ResearchSection[] = [FINDINGS_SECTION, ...RESEARCH_SECTIONS]
