export type XDemoEventKey = 'press' | 'launch' | 'incident' | 'campaign'

type Interest = 'ad' | 'affiliate' | 'vendor' | 'none_declared'

type Relation = 'customer' | 'former_customer' | 'evaluating' | 'unknown'

export type XDemoMentionPlan = {
  stance: 'praise' | 'criticism' | 'comparison' | 'neutral'
  text: string
  textPt?: string
  interest?: Interest
  relation: Relation
  evidence?: string
  switching?: { status: 'switched' | 'threatens'; from: string; to: string | null; reason: string }
  response?: { status: 'replied' | 'not_checked' | 'unavailable'; by?: 'company' | 'person'; text?: string; textPt?: string }
  event?: XDemoEventKey
  ageDays: number
  likes: number
}

export const X_DEMO_MENTIONS: XDemoMentionPlan[] = [
  { stance: 'comparison', text: '#publi Comparei {b} e {r} numa semana de vendas. {b} resume melhor.', interest: 'ad', relation: 'unknown', evidence: '#publi', ageDays: 44, likes: 210, event: 'campaign' },
  { stance: 'criticism', text: 'Sou cliente da {b} e a transcrição trocou metade dos nomes da reunião de hoje.', relation: 'customer', evidence: 'Sou cliente da', response: { status: 'replied', by: 'company', text: 'Sentimos muito. Pode mandar o horário da chamada para o suporte?' }, event: 'incident', ageDays: 99, likes: 96 },
  { stance: 'praise', text: 'Uso a {b} todo dia e voltei numa decisão da semana passada em dois cliques.', relation: 'customer', evidence: 'Uso a', response: { status: 'replied', by: 'person', text: 'Era exatamente esse o plano. Obrigado por contar!' }, ageDays: 12, likes: 64 },
  { stance: 'neutral', text: 'Entrou um robô da {b} na call de hoje e ninguém sabia quem tinha chamado.', relation: 'unknown', ageDays: 9, likes: 38 },
  { stance: 'comparison', text: 'Testing {b} against {r} for our team of five. The free plan runs out fast on both.', textPt: 'Testando a {b} contra a {r} para nosso time de cinco. O plano grátis acaba rápido nas duas.', relation: 'evaluating', evidence: 'Testing', response: { status: 'not_checked' }, ageDays: 28, likes: 57 },
  { stance: 'comparison', text: 'Saí da {r} e fui para a {b}: o resumo em português finalmente faz sentido.', relation: 'customer', evidence: 'fui para a', switching: { status: 'switched', from: '{r}', to: '{b}', reason: 'resumo em português' }, ageDays: 66, likes: 88 },
  { stance: 'criticism', text: 'Pago a {b} há um ano. Mais uma cobrança por usuário e eu vou para a {r}.', relation: 'customer', evidence: 'Pago a', switching: { status: 'threatens', from: '{b}', to: '{r}', reason: 'preço por usuário' }, response: { status: 'replied', by: 'company', text: 'Existe um plano anual com desconto. Chamamos no privado.' }, ageDays: 33, likes: 141 },
  { stance: 'neutral', text: 'A {b} anunciou leitura de reuniões em português. Alguém já testou?', relation: 'unknown', response: { status: 'replied', by: 'company', text: 'Já está no ar para todas as contas.' }, event: 'launch', ageDays: 148, likes: 72 },
  { stance: 'comparison', text: 'Link de afiliado no perfil: entre {b}, {r} e {s}, eu fico com a {b} para vendas.', interest: 'affiliate', relation: 'customer', evidence: 'Link de afiliado no perfil', ageDays: 52, likes: 120, event: 'campaign' },
  { stance: 'praise', text: 'The new {b} summary caught the action item I had already forgotten.', textPt: 'O novo resumo da {b} pegou a tarefa que eu já tinha esquecido.', relation: 'customer', evidence: 'caught the action item I had already forgotten', event: 'launch', ageDays: 143, likes: 180 },
  { stance: 'criticism', text: 'A {b} ficou fora do ar bem na hora da reunião com o cliente.', relation: 'customer', evidence: 'reunião com o cliente', response: { status: 'replied', by: 'company', text: 'O serviço voltou. Vamos recuperar as gravações afetadas.' }, event: 'incident', ageDays: 100, likes: 164 },
  { stance: 'comparison', text: 'Publicidade: conheça a {b}, a alternativa à {r} que grava sem complicação.', interest: 'ad', relation: 'unknown', evidence: 'Publicidade', ageDays: 41, likes: 45, event: 'campaign' },
  { stance: 'neutral', text: 'Qual a diferença entre {b} e um gravador de tela comum? Pergunta sincera.', relation: 'evaluating', evidence: 'Pergunta sincera', response: { status: 'unavailable' }, ageDays: 75, likes: 31 },
  { stance: 'comparison', text: 'Migramos da {b} para a {r} porque o CRM não sincronizava.', relation: 'former_customer', evidence: 'Migramos da', switching: { status: 'switched', from: '{b}', to: '{r}', reason: 'CRM não sincronizava' }, ageDays: 210, likes: 77 },
  { stance: 'neutral', text: 'Vi a {b} numa lista de ferramentas para reunião. Salvei para depois.', relation: 'unknown', ageDays: 262, likes: 18, event: 'press' },
  { stance: 'comparison', text: 'I sell meeting software too: {b} is fine for notes, but {s} is stronger on coaching.', textPt: 'Eu também vendo software de reunião: a {b} serve para notas, mas a {s} é mais forte em treinamento.', interest: 'vendor', relation: 'unknown', evidence: 'I sell meeting software too', ageDays: 119, likes: 26 },
  { stance: 'praise', text: 'Minha equipe parou de disputar quem anota. A {b} resolveu essa briga.', relation: 'customer', evidence: 'Minha equipe', ageDays: 190, likes: 52 },
  { stance: 'criticism', text: 'Cancelei a {b}. Depois do terceiro resumo inventando prazo, não dá.', relation: 'former_customer', evidence: 'Cancelei a', switching: { status: 'switched', from: '{b}', to: null, reason: 'resumo inventando prazo' }, response: { status: 'not_checked' }, ageDays: 87, likes: 109 },
  { stance: 'comparison', text: '#ad {b} vs {r}: same meeting, side by side. Link in bio.', textPt: '#ad {b} contra {r}: a mesma reunião, lado a lado. Link na bio.', interest: 'ad', relation: 'unknown', evidence: '#ad', ageDays: 160, likes: 93, event: 'launch' },
  { stance: 'neutral', text: 'Alguém sabe se a {b} avisa os participantes antes de gravar?', relation: 'evaluating', evidence: 'Alguém sabe se', response: { status: 'replied', by: 'company', text: 'Avisa sim, na entrada da chamada.' }, ageDays: 21, likes: 29 },
  { stance: 'neutral', text: 'Palestra de hoje citou a {b} como exemplo de produto que entra pela reunião.', relation: 'unknown', ageDays: 255, likes: 22, event: 'press' },
  { stance: 'comparison', text: 'Uso a {r} de graça. A {b} precisa de um motivo melhor para eu trocar.', relation: 'evaluating', evidence: 'Uso a', ageDays: 135, likes: 41 },
  { stance: 'criticism', text: 'The {b} bot joined before me and my client asked who was recording.', textPt: 'O robô da {b} entrou antes de mim e meu cliente perguntou quem estava gravando.', relation: 'customer', evidence: 'my client asked who was recording', response: { status: 'replied', by: 'person', text: 'Good catch. You can set it to join only after you do.', textPt: 'Boa observação. Dá para configurar para ele entrar só depois de você.' }, ageDays: 58, likes: 133 },
  { stance: 'praise', text: 'Suporte da {b} respondeu em dez minutos e resolveu. Raro.', relation: 'customer', evidence: 'respondeu em dez minutos', ageDays: 5, likes: 37 },
  { stance: 'comparison', text: 'Cupom no primeiro comentário: {b} é a {r} que cabe no bolso.', interest: 'affiliate', relation: 'unknown', evidence: 'Cupom no primeiro comentário', ageDays: 47, likes: 48, event: 'campaign' },
  { stance: 'neutral', text: 'Reunião gravada pela {b}, ata enviada, ninguém leu. Segue o jogo.', relation: 'customer', evidence: 'ata enviada', ageDays: 170, likes: 61 },
  { stance: 'comparison', text: 'Se a {r} não arrumar o áudio em português até o fim do mês, testo a {b}.', relation: 'evaluating', evidence: 'testo a', switching: { status: 'threatens', from: '{r}', to: '{b}', reason: 'áudio em português' }, ageDays: 112, likes: 34 },
  { stance: 'neutral', text: 'A {b} abriu vaga de suporte em português.', relation: 'unknown', ageDays: 296, likes: 14 },
  { stance: 'criticism', text: 'Desde a falha de setembro não confio na {b} para reunião importante.', relation: 'customer', evidence: 'não confio na', switching: { status: 'threatens', from: '{b}', to: null, reason: 'falha em reunião' }, event: 'incident', ageDays: 92, likes: 58 },
  { stance: 'comparison', text: 'Disclosure: I consult for {s}. Still, {b} has the cleaner share page.', textPt: 'Aviso: presto consultoria para a {s}. Ainda assim, a página de compartilhamento da {b} é mais limpa.', interest: 'vendor', relation: 'unknown', evidence: 'I consult for', ageDays: 225, likes: 19 },
  { stance: 'neutral', text: 'Hoje descobri que dá para ligar a {b} ao calendário do time.', relation: 'customer', evidence: 'ligar a', ageDays: 64, likes: 16 },
  { stance: 'praise', text: 'We closed the quarter using {b} clips to coach new reps.', textPt: 'Fechamos o trimestre usando trechos da {b} para treinar vendedores novos.', relation: 'customer', evidence: 'We closed the quarter using', ageDays: 80, likes: 84 },
  { stance: 'criticism', text: 'Pedi exclusão das gravações na {b} e ainda espero resposta.', relation: 'former_customer', evidence: 'ainda espero resposta', response: { status: 'unavailable' }, ageDays: 15, likes: 71 },
  { stance: 'neutral', text: 'Thread sobre consentimento em gravação cita a {b} e outras três.', relation: 'unknown', response: { status: 'not_checked' }, ageDays: 238, likes: 47, event: 'press' },
  { stance: 'praise', text: 'Para aula online, achei a {b} mais simples que a {r}.', relation: 'customer', evidence: 'achei a', ageDays: 310, likes: 23 },
  { stance: 'neutral', text: 'Quem usa {b} em reunião com cliente de fora: o resumo sai em qual idioma?', relation: 'evaluating', evidence: 'Quem usa', ageDays: 338, likes: 20 },
]
