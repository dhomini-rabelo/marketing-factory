import {
  RESEARCH_CHAPTERS,
  type ResearchChapter,
  type ResearchQuestion,
} from '@/pages/instagram/utils/research-questions'

export type CentralQuestion = ResearchQuestion & { chapter: ResearchChapter }

export const CENTRAL_QUESTIONS: CentralQuestion[] = RESEARCH_CHAPTERS.flatMap((chapter) =>
  chapter.questions.filter(({ isCentral }) => isCentral).map((question) => ({ ...question, chapter })),
)
