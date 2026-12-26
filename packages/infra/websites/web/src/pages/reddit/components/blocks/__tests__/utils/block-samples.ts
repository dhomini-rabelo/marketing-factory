import type {
  AnalysisCard,
  Finding,
  RichText,
  TableView,
  TallyRow,
  TallyView,
} from '@/pages/reddit/utils/research-view'

export function plain(text: string): RichText {
  return [{ kind: 'text', text }]
}

export function buildTallyRow(item: string, changes: Partial<TallyRow> = {}): TallyRow {
  return {
    item: plain(item),
    count: plain('3 de 9 relatos'),
    isSingleSighting: false,
    quote: { kind: 'quoted', text: plain(`frase sobre ${item}`) },
    translation: null,
    source: null,
    ...changes,
  }
}

export function buildTally(changes: Partial<TallyView> = {}): TallyView {
  return {
    side: 'unico',
    label: null,
    rows: [buildTallyRow('Fila na entrega')],
    hiddenRows: [],
    apartRows: [],
    gaps: [],
    ...changes,
  }
}

export const foldableTable: TableView = {
  head: [plain('Loja'), plain('Preço'), plain('Entrega'), plain('Observação')],
  rows: [
    [plain('Padaria Aurora'), plain('barato'), plain('dois dias'), plain('fecha cedo')],
    [plain('Mercado Boreal'), plain('caro'), plain('no mesmo dia'), plain('aceita troca')],
  ],
  visibleColumns: 2,
}

export const sampleCard: AnalysisCard = {
  number: 4,
  title: plain('Quem compra pão pela manhã volta mais'),
  reasoning: null,
  size: plain('12 de 40 relatos'),
  confidence: { level: 'média', reason: plain('poucas fontes') },
  details: [
    { label: 'Evidência', text: plain('relatos de vizinhos'), items: [plain('fila às sete')], isHypothesis: false },
    { label: 'Por quê (inferência)', text: plain('rotina fixa'), items: [], isHypothesis: true },
  ],
}

export const sampleFinding: Finding = {
  number: 2,
  title: plain('O cheiro atrai quem passa'),
  body: plain('A porta aberta leva gente para dentro.'),
  confidence: null,
}
