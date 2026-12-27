import { RESEARCH_CHAPTERS } from '@/pages/instagram/utils/research-questions'

export type ResearchSection = {
  id: string
  label: string
}

export const STEPS_SECTION: ResearchSection = { id: 'etapas', label: 'Etapas' }

export const LIBRARY_SECTION: ResearchSection = { id: 'acervo', label: 'Acervo' }

export const RESEARCH_SECTIONS: ResearchSection[] = [STEPS_SECTION, LIBRARY_SECTION, ...RESEARCH_CHAPTERS]
