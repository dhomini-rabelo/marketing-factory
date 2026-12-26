import { HOT_NEWS_WINDOW_DAYS } from '@/layout/utils/prompts/hot-news-limits'

export const HOT_NEWS_STEPS = [
  'Clique em "Pesquisar notícias quentes" e copie o prompt.',
  `Cole o prompt no Grok Bot: ele pesquisa as notícias dos últimos ${HOT_NEWS_WINDOW_DAYS} dias do nicho e grava a lista.`,
  'Quando ele terminar, recarregue esta tela.',
]
