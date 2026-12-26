# Como o Reddit funciona e o que ele pune

> Material anterior à análise de mercado, guardado para consulta.

Coleta de 24/12/2026. Esta parte explica quem vê um post, o que faz uma conta ser barrada e o que mudou em 2026. As táticas, os casos e os anúncios estão em [táticas, casos e anúncios](apendice-taticas-casos-e-anuncios.md).

## O que importa

1. **O histórico da conta vem antes do texto.** O Reddit dá a cada conta uma nota oculta de confiança, e as comunidades podem filtrar quem tem nota baixa. A descrição vem de quem vende ferramenta e de páginas oficiais que não abrimos. **Inferência:** conta nova que chega divulgando produto é o perfil que esses filtros procuram.
2. **Cada comunidade tem a própria lei.** O contrato do Reddit dá aos moderadores o direito de criar e aplicar regras. A "regra 9:1" (nove participações para cada divulgação) é norma de comunidade; o que achamos indica que deixou de ser aplicada no site inteiro em 2017.
3. **Replicar o mesmo texto de lançamento ficou mais arriscado.** Desde outubro de 2026, o Reddit testa uma pausa de 12 horas para quem posta conteúdo muito parecido em comunidades demais. É um experimento, sem limite publicado; não confirmamos se virou regra para todos.
4. **O Reddit como atalho para aparecer no ChatGPT perdeu força.** Duas medições datam a queda em agosto de 2026, e uma terceira mostra o nível baixo entre agosto e novembro. O AI Overviews, resumo de IA do Google, caiu bem menos.
5. **O tráfego vindo do Google está caindo**, e o próprio Reddit declarou isso à SEC, o regulador americano do mercado de capitais. **Inferência:** contar com um post antigo ranqueado é uma aposta pior do que era há um ano.
6. **Há público no Brasil, mas não um total oficial de usuários ativos.** Os anúncios do Reddit alcançavam 17,8 milhões de pessoas no país segundo relatório de novembro de 2026. Isso mede alcance de anúncio, não uso, e caiu 10,4% em um ano. O crescimento forte que o Reddit declarou é do início de 2025 (seção 8).

### Como ler as evidências

- **"(não aberta)"** marca fonte vista só no resultado da busca. Serve de pista, não de base para decisão.
- **"(vende …)"** marca fonte com interesse comercial no tema.
- **Inferência** e **recomendação** aparecem com esse nome. O resto é o que a fonte afirma.
- **Limite principal:** o site e a central de ajuda do Reddit recusam acesso automático. Do texto oficial, lemos só o que o Reddit entregou à procuradoria de Nova York, que inclui o contrato de uso em vigor desde 01/07/2026. As demais regras chegaram transcritas por terceiros.

## 1. Quem vê um post

### O que o Reddit mudou em 2026

- **Ordem dentro da comunidade.** O padrão passou de Hot (em alta) para Best (melhores). A mudança apareceu numa edição de 28/10/2026 da página oficial de recomendações, segundo a [The Reddit Marketing Agency](https://www.theredditmarketingagency.com/post/reddit-algorithm-update-october-2026) (vende marketing no Reddit), que comparou a página com cópias arquivadas até agosto. A própria agência avisa que a troca pode ter ocorrido em qualquer dia entre 9/8 e 28/10. O Reddit não publicou como o Best de comunidade ordena.
- **Feed inicial.** Foi dividido em For You, com recomendações, e Following, só com o que a pessoa segue. O modelo novo foi treinado com 20 vezes mais dados do Reddit e passou a se atualizar em 4 dias, não em 9, conforme a [carta do 3º trimestre à SEC](https://www.sec.gov/Archives/edgar/data/0001713445/000171344526000114/exhibit992q326.htm).
- **Quem fica fora das recomendações.** Desde setembro, contas que o Reddit mandou provar que são humanas e as que não registraram sua automação. Conta que nunca recebeu esse pedido não entra na regra. Em dezembro, a aba Popular passou a usar o país do IP. As duas mudanças estão no [Releasebot](https://releasebot.io/updates/reddit), que agrega as notas de versão oficiais.

### O que a pesquisa acadêmica mostra

- **Comentário recente pesa.** Uma [auditoria do r/popular](https://arxiv.org/html/2502.20491v3) acompanhou 10 mil posts de 694 comunidades entre 2022 e 2023. O total de comentários, os comentários dos últimos 10 minutos e os votos recentes foram os melhores sinais de que um post subiria ou ficaria. Subir uma posição se associou a 8% mais comentários. O estudo é observacional, explica de 23% a 29% da variação e é anterior às mudanças de 2026.
- **Um resultado contraintuitivo:** no mesmo estudo, pontuação alta se associou a menor chance de permanecer na página.
- **O primeiro voto influencia os seguintes.** Num agregador parecido com o Reddit, um voto positivo inicial elevou a nota final em cerca de 25%, e o negativo tendeu a ser corrigido ([Science, 2013](https://pubmed.ncbi.nlm.nih.gov/23929980/), não aberta).

### A fórmula pública é antiga

O [código que o Reddit abriu](https://raw.githubusercontent.com/reddit-archive/reddit/master/r2/r2/lib/db/_sorts.pyx) vai de 2006 a 2015. Serve para entender a lógica, não para prever o alcance de hoje.

| Ordenação | Como funcionava |
|---|---|
| Hot | Somava o logaritmo do saldo de votos ao horário do post. Pela fórmula, ter 10 vezes mais saldo equivalia a ser 12,5 horas mais novo (conta nossa) |
| Controvérsia | Premiava volume alto com votos divididos; zerava se um dos lados não tivesse voto |
| Comentários (Best) | Usava uma estimativa conservadora da aprovação (intervalo de Wilson, 80%); o horário não entrava |

"Velocidade dos primeiros votos" e "tempo de leitura" como sinais de 2026 só aparecem em blogs de marketing, como o da [Conbersa](https://www.conbersa.ai/learn/reddit-algorithm-explained) (não aberta). Sobre a aba Rising (subindo), não achamos nada atual.

### Busca interna e Reddit Answers

O Reddit tinha mais de 80 milhões de pessoas por semana usando a busca interna no fim de 2025, contra 60 milhões um ano antes. O Answers, que responde com IA a partir das conversas, tinha 6 milhões por semana em 2025. Os dados são do [Keywords Everywhere](https://keywordseverywhere.com/news/social-algorithm-updates/reddit-in-google-search/) (vende ferramenta de palavras-chave), que nota que a carta do 2º trimestre de 2026 deixou de publicar os dois números.

O Answers foi incorporado à busca principal em maio de 2026 ([iTechGuides](https://www.itechguides.com/reddits-new-ai-search-tool-helps-you-find-reddit-answers-without-google-heres-what-changed-in-2026/), não aberta). Desde setembro há uma aba experimental chamada Ask ([Releasebot](https://releasebot.io/updates/reddit)).

## 2. Confiança da conta e filtros

Karma é a pontuação pública que a conta acumula com votos. Ele é só uma das travas.

| Filtro | O que faz | Fonte |
|---|---|---|
| CQS (Contributor Quality Score) | Nota oculta em cinco níveis, de Lowest a Highest. Os sinais sugeridos são remoções e denúncias, idade, karma, participação em várias comunidades, rede, dispositivo e e-mail verificado | [Postpone](https://postpone.app/blog/understanding-reddits-contributor-quality-score) (vende agendador), 2025 |
| AutoModerator | Robô de regras da comunidade; pode usar o CQS. No piloto de 2023, trocar travas de karma e idade por CQS reduziu em 43 pontos percentuais as reversões de decisões do robô | [Anúncio em r/modnews](https://www.reddit.com/r/modnews/comments/16is6dh/) (não aberta) |
| Crowd Control | Recolhe ou retém o que vem de quem ainda não é de confiança ali; no nível máximo, de todo não membro | [Ajuda do Reddit](https://support.reddithelp.com/hc/en-us/articles/15484545006996-Crowd-Control) (não aberta) |
| Filtro de reputação | Usa o CQS e julga a conta, não o texto | Mesma página (não aberta) |
| Rules Hub | IA que aplica as regras escritas pela comunidade; testado em mais de 700 | [ALM Corp](https://almcorp.com/news/reddit-ai-moderation-tools-rules-hub-scraper-protection-august-2026/), ago/2026 |

**Direção de 2026:** em agosto, o Reddit disse que seus novos sistemas contra abuso podem, com o tempo, permitir que as comunidades dependam menos de karma e idade da conta ([TechCrunch](https://techcrunch.com/2026/08/05/reddit-aims-to-make-karma-less-important-for-first-time-posters-with-shift-to-ai-moderation-tools/)). É uma possibilidade anunciada, não o fim das travas. Os limites variam por comunidade, e não achamos número oficial.

### Shadowban

Shadowban é a supressão silenciosa: a pessoa continua postando, mas os outros não veem. A evidência é fraca, porque vem de quem vende ferramenta.

- **Como se confere:** quem tem a conta entra logado em reddit.com/appeal. Se a página disser que não há o que apelar, não há shadowban, segundo a [Postpone](https://help.postpone.app/platforms/reddit/spam-suspensions-and-shadowbans). Outro sinal citado é o perfil não abrir em janela anônima ([Beebom](https://beebom.com/how-find-youre-shadowbanned-reddit), não aberta).
- **Causas listadas pela Postpone:** conta nova ou com pouco karma, e-mail não verificado, denúncias, conteúdo repetido em muitas comunidades, volta depois de banimento e ferramentas de voto.
- **Não confundir** com o filtro de uma comunidade, que só manda o post para a fila do moderador.
- **Conflito:** as fontes divergem sobre quantos tipos existem e quanto dura. Uma fala em "para sempre"; outra, em 5 a 7 dias depois do recurso (a [Upvote Partners](https://upvotepartners.com/en/blog/reddit-shadowban) está entre as consultadas; não aberta).

## 3. Regras do site

### O que lemos no texto oficial

O [relatório do Reddit à procuradoria de Nova York](https://ag.ny.gov/sites/default/files/social-media-policy-report/2026-q1q2-reddit-inc-policy-1.pdf), de outubro de 2026, inclui o contrato de uso em vigor desde 01/07/2026, na versão para quem mora fora do Espaço Econômico Europeu, do Reino Unido e da Suíça. É a que alcança o Brasil. Os trechos abaixo foram conferidos no arquivo.

- **Poder dos moderadores:** eles podem "create and enforce rules for the subreddits you moderate" (criar e aplicar regras nas comunidades que moderam), sem contrariar os termos, as regras do site e o código dos moderadores.
- **Pagar moderador é proibido:** "You may not perform moderation actions in return for any form of compensation, consideration, gift, or favor from third parties". Nem dinheiro, nem presente, nem favor.
- **Punição:** "Certain violations give rise to an immediate permanent ban of an account." Nas demais, pode haver aviso, suspensão de 3 dias, de 7 dias e, por fim, banimento permanente.
- **Outras proibições citadas:** spam, manipulação de conteúdo, falsa identidade e enganar de propósito (Regra 5).
- **Coletar dados é proibido fora do que o contrato permite:** o veto vale para "access, search, or collect data from the Services by any means (automated or otherwise)", ou seja, por qualquer meio, automático ou não. Raspar o site exige consentimento prévio por escrito.
- **Explorar o conteúdo também:** sem acordo escrito, não se pode "license, sell, transfer, assign, distribute, host, or otherwise commercially exploit" os serviços ou o conteúdo, criar obra derivada deles nem usá-los para construir produto semelhante ou concorrente. A ressalva é a lei local que impeça essa restrição.
- **Sobre IA:** o contrato autoriza o próprio Reddit a treinar modelos com o que o usuário publica. Não achamos regra sobre postar texto escrito com IA.

**O que o contrato não trata:** a análise com IA de uma página guardada para uso próprio. Silêncio não é permissão. Não abrimos as regras do site nem a política de conteúdo público, que o contrato incorpora. Isto é leitura nossa, não parecer jurídico.

### O que terceiros transcreveram

Estas linhas são paráfrases: o texto original não foi lido.

| Tema | Regra | Quem transcreveu |
|---|---|---|
| Autopromoção | É spam quando a participação consiste principalmente em links para um negócio seu ou que beneficia você | [EGGKNITE](https://www.eggknite.com/blog/reddit-self-promotion-rules-for-brands), out/2026 |
| Regra 2 | Participar de forma autêntica, em comunidades nas quais se tem interesse pessoal | EGGKNITE |
| Identidade | Não distorcer identidade ou vínculo para enganar | EGGKNITE |
| Várias contas | A página sobre perturbar comunidades lista contas múltiplas, serviços de voto e automação | EGGKNITE |
| Voto combinado | Não organizar grupo de pessoas ou bots para votar num post | [RedReplier](https://redreplier.com/blog/reddit-vote-manipulation) (vende ferramenta), set/2026 |
| Aplicativos | Não podem manipular votos ou karma | RedReplier |

A etiqueta do Reddit resume o espírito: tudo bem ser um usuário que tem um site; não tudo bem ser um site que tem uma conta ([Redship](https://redship.io/blog/reddit-self-promotion-rules), vende ferramenta de prospecção no Reddit).

### A regra 9:1

Em maio de 2017, um administrador teria anunciado o fim da aplicação do "1 em 10" no site inteiro, rebaixando a página a orientação ([r/modnews](https://www.reddit.com/r/modnews/comments/6bj5de/), não aberta). Guias de 2026 ainda a tratam como oficial, então há **conflito**. A [Redship](https://redship.io/blog/reddit-self-promotion-rules) cita a proporção 90/10 sem origem oficial e menciona comunidades que exigem 99/1.

**Recomendação:** para quem participar, vale a regra escrita da comunidade. Onde ela não diz nada, 9:1 é um piso de prudência.

### Escala, automação e IA

- **Repetição (em teste):** pausa de 12 horas para conteúdo muito parecido em comunidades demais. O registro de 8/10/2026 a descreve como experimento, com expansão ao longo do mês. Não há número de comunidades nem definição de "parecido" ([Releasebot](https://releasebot.io/updates/reddit), [The Reddit Marketing Agency](https://www.theredditmarketingagency.com/post/reddit-algorithm-update-october-2026)).
- **Volume da limpeza, segundo o Reddit:** cerca de 100 mil contas automatizadas removidas por dia ([Help Net Security](https://www.helpnetsecurity.com/2026/03/26/reddit-human-verification-changes/), mar/2026); cerca de 23 milhões de visualizações de spam bloqueadas e quase 2 milhões de votos falsos revogados por dia ([Releasebot](https://releasebot.io/updates/reddit), jul/2026).
- **Verificação humana:** desde 25/03/2026, conta com sinais de automação pode ter de provar que é de uma pessoa, e falhar gera restrição. Desde 31/03, perfis automatizados podem levar o rótulo "[App]" ([Help Net Security](https://www.helpnetsecurity.com/2026/03/26/reddit-human-verification-changes/)).
- **Texto escrito com IA:** não há proibição no site inteiro, mas muitas comunidades proíbem ou exigem aviso ([ReddGrow](https://reddgrow.ai/blog/ai-generated-reddit-comments-risks-and-rules/), vende ferramenta, nov/2026).
- **Menções plantadas de marca:** o Reddit usa IA para achar campanha coordenada, checa contas novas antes de postarem e removeu parte dos posts de uma agência que dizia ter levado clientes ao ChatGPT em um dia ([TNW](https://thenextweb.com/news/reddit-ai-marketing-slop-geo-crackdown), jul/2026).

### Dizer quem você é

- **Estados Unidos:** funcionário que avalia produto do empregador deve declarar o vínculo, e citá-lo só no perfil não basta ([FTC](https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking)). A página não trata do Reddit; aplicá-la aqui é inferência.
- **Brasil:** o CONAR, órgão de autorregulamentação da publicidade, atualizou o guia de influenciadores em [13/05/2026](https://www.meioemensagem.com.br/midia/conar-atualiza-guia-para-influenciadores-digitais). Toda relação comercial deve ser identificada, inclusive permuta, comissão e brinde ([Propmark](https://propmark.com.br/artigos/o-novo-guia-do-conar-para-influenciadores-e-os-riscos-da-falta-de-transparencia/)). O artigo não fala de dono de empresa nem do Reddit.

O risco legal está detalhado na [apêndice de táticas](apendice-taticas-casos-e-anuncios.md#3-erros-escândalos-e-risco-legal).

## 4. Moderação na prática

- **Quem remove:** moderadores voluntários fizeram mais da metade das remoções no 2º semestre de 2025 ([TNW](https://thenextweb.com/news/reddit-ai-marketing-slop-geo-crackdown)). Em 2024, a divisão citada era de metade moderadores e metade equipe do Reddit, com cerca de três quartos automatizados ([404 Media](https://www.404media.co/ai-is-poisoning-reddit-to-promote-products-and-game-google-with-parasite-seo/)).
- **Como reconhecem IA:** pelo padrão do texto, histórico da conta, desvio do estilo da comunidade e erros factuais, segundo [15 moderadores entrevistados em 2023](https://arxiv.org/html/2311.12702v7). Um deles, do r/CryptoCurrency, relatou empresas postando "pesquisa neutra" feita por IA para promover produto.
- **Como barram marcas:** um moderador do r/SkincareAddiction baniu uma conta e passou a filtrar o nome da marca Honeydew Labs. Um do r/loseit mantém lista de marcas filtradas. O r/indieheads criou verificação para gravadoras ([The Reddit Detectives](https://reddvisible.beehiiv.com/p/the-reddit-detectives-hunting-fake-brand-conversations), ago/2026). A fonte aponta para uma [reportagem do The Verge](https://www.theverge.com/ai-artificial-intelligence/973098/reddit-ai-search-seo-marketing-brands-spam) (não aberta).
- **O que irrita:** propaganda disfarçada de conversa (astroturfing), a mesma marca elogiada várias vezes e comentário promocional em post antigo ([Index Lab](https://www.indexlab.ai/blog/reddit-ai-spam-response), não aberta).
- **Pedir permissão:** algumas comunidades liberam promoção só com aprovação; outras proíbem de todo ([arXiv 2505.18318](https://arxiv.org/pdf/2505.18318), não aberta). Não achamos modelo de mensagem aos moderadores com resultado comprovado.

**Inferência:** o pior desfecho não é perder um post. É o nome do produto entrar no filtro da comunidade, porque isso barra também quem o recomenda de boa-fé.

## 5. Formato, título e horário

A evidência é fraca. Nenhum estudo isola causa, e os resultados se contradizem.

| Estudo | Base | Achado | Ressalva |
|---|---|---|---|
| [Syften](https://syften.com/blog/best-time-to-post-on-reddit/) (vende monitoramento), out/2026 | 641.202 posts, 12 comunidades de tecnologia e startups, um ano | Mais respostas às 02:00 UTC (23h de Brasília), com 5,30 em 24 h; pior às 06:00 UTC, com 3,62. Quarta-feira lidera em 24 h; sexta, em 7 dias | Mede respostas, não votos; só essas 12 |
| [SociaVault](https://sociavault.com/blog/best-time-to-post-on-reddit) (vende dados), dez/2026 | 4.165 posts, 15 comunidades | Horário quase não muda votos (±3 pontos). Comentários vão melhor das 9h às 15h de Nova York. Imagem e título em pergunta ajudam comentários | Uma semana, a do feriado de Ação de Graças |
| [UpvoteGG](https://upvotegg.com/blog/what-gets-upvoted-on-reddit) (vende votos e contas), jul/2026 | 34.095 posts, 50 comunidades, 3 anos | Entre os 10% melhores, texto é 95,2% nas comunidades pequenas, 53% nas médias, 73,4% nas grandes e 0,2% nas gigantes, onde dominam links (48,4%) e imagens (37,8%) | Amostra só de posts já bem colocados |
| [Upvote.net](https://markets.financialcontent.com/statesmanexaminer/article/abnewswire-2026-3-25-reddit-marketing-experts-reveal-what-actually-gets-upvoted-1000-post-study-by-upvotenet-uncovers-timing-format-and-subreddit-size-as-dominant-factors) (vende votos e contas), mar/2026 | 1.000 posts do r/all, um único dia | Sobre texto, link teve +129% e vídeo +78%; repost entre comunidades, +195%; título em pergunta, −16%. Das 9h às 12h de Nova York, 6.479 votos; das 21h às 24h, 783 | Só vencedores de um dia; comunicado pago |

As fontes sobre voto e conta à venda aparecem aqui só pelos dados. Comprar qualquer um dos dois viola as regras.

- **Título:** a relação entre tamanho e votos é fraca (0,165 numa escala até 1, em 22,1 milhões de posts de humor; [AACL 2026](https://aclanthology.org/2026.aacl-short.20.pdf), não aberta). O mesmo conteúdo rende diferente conforme título, comunidade e hora ([ICWSM 2013](https://ai.stanford.edu/~jure/pubs/reddit-icwsm13.pdf), não aberta).
- **AMA** ("pergunte-me qualquer coisa"): é um tipo de post próprio, agendável com até 21 dias e até 5 coanfitriões ([PostInstantly](https://postinstantly.com/guides/how-to-host-an-ama-on-reddit), não aberta).
- **Mídia:** desde junho de 2026 há vídeo em comentário, e a comunidade liga ou desliga imagem, vídeo e link separadamente ([Releasebot](https://releasebot.io/updates/reddit)).
- **Sem dado de desempenho:** enquete e chat.

**Inferência:** para comunidades pequenas e profissionais, texto é a aposta mais coerente com os dados. Horário só vale medir na comunidade-alvo.

## 6. Conta de marca e comunidade própria

**Reddit Pro** é o painel gratuito para empresas. Mostra tendências por palavra-chave, links do seu domínio já compartilhados e sugestões de comunidades com as regras de cada uma; também importa conteúdo por RSS ([PPC Land](https://ppc.land/reddit-opens-its-publisher-toolkit-to-everyone-and-the-timing-is-no-accident/)). **Não serve para ouvir conversas em português:** a aba de tendências só reúne conversas em inglês, segundo a [UpvotePartners](https://upvotepartners.com/en/blog/reddit-pro-for-business) e a [ReddiReach](https://www.reddireach.com/blog/reddit-pro-review), agências que vendem serviço de Reddit. Se uma empresa do Brasil consegue se cadastrar está em conflito entre as fontes ([apêndice de táticas](apendice-taticas-casos-e-anuncios.md#reddit-pro-no-brasil)). As ferramentas para veículos de mídia abriram sem fila em 30/03/2026. O Reddit declara +46% de visualizações medianas e +48% de comentários no piloto de seis meses, sem publicar o método ([Press Gazette](https://pressgazette.co.uk/platforms/reddit-says-publisher-post-views-up-46-after-pro-tools-rollout/)).

**Selo de verificação:** cinza, em beta público para empresas no Reddit Pro desde 09/07/2026; para pessoas, segue em teste restrito ([CloudsPress](https://www.cloudspress.com/reddits-gray-verification-badges-who-can-get-one-now/)). Um resumo de busca, não aberto, diz que o selo não dá vantagem no feed.

**Subreddit próprio** (subreddit é uma comunidade do Reddit):

- A [Karmic](https://www.withkarmic.com/reddit-marketing-guide) (vende lançamento de subreddit) recomenda reservar cedo o nome da marca. Também sugere criar comunidade temática só em nicho durável e mal atendido.
- O único caso com número é o da [Thoughtlytics](https://www.thoughtlytics.com/newsletter/saas-subreddit-growth-case-study) (agência): comunidade sem marca, de 3 a mais de 7 mil membros em 45 dias, com 5 a 6 posts por dia. Ela não diz o nome, então não dá para conferir.
- Os requisitos para criar (idade, karma), o código completo dos moderadores e um roteiro dos primeiros 90 dias não foram encontrados em fonte aberta.

**Devvit** é a plataforma de aplicativos que rodam dentro das comunidades, e o caminho que o Reddit oferece a quem perde a API. O bônus de US$ 1.000 por app migrado exigia inscrição até 30/11/2026, então já fechou. Seguem citados fundos de até US$ 167 mil por app ([PPC Land](https://ppc.land/reddit-to-halt-public-data-api-access-in-march-2027-as-14-000-apps-register/)).

## 7. Reddit no Google e nas IAs

### Google

- **Declarado à SEC:** as indicações de busca caíram de forma relevante no 3º trimestre. Em outubro, a perda média passou de 1 milhão por semana. O Reddit avisa que os usuários diários podem cair no 4º trimestre, a partir da base de 130 milhões, por um percentual baixo de dois dígitos, sem dar o número ([carta do 3º trimestre](https://www.sec.gov/Archives/edgar/data/0001713445/000171344526000114/exhibit992q326.htm)).
- **Medido por terceiros:** a visibilidade nos EUA caiu 20% de 1 a 21/12/2026 e cerca de 30% desde antes da atualização de novembro, segundo a SISTRIX. Para os mesmos dois intervalos, a Ahrefs estima queda de cerca de 12% e de 20% no tráfego orgânico dos EUA ([Search Engine Journal](https://www.searchenginejournal.com/google-visibility-in-december-reddit-down-yelp-and-youtube-up/602679/)). Visibilidade é índice de posição, não visita.
- **Conflito:** entre 21/5 e 5/6/2026, a SISTRIX viu queda de 13,7%, enquanto a SE Ranking viu o Reddit crescer no top 3 em todos os 20 nichos que acompanha, comparando o pós-atualização de março com o de maio (mesma matéria). Métricas e intervalos diferem.
- **Licença:** o contrato de dados com o Google entrou nos 120 dias finais em 17/12/2026, sem decisão anunciada. Termos e pagamento seguem valendo ([Keywords Everywhere](https://keywordseverywhere.com/news/social-algorithm-updates/reddit-in-google-search/)).

### Respostas de IA

Quase todos os estudos vêm de quem vende otimização para IA. A [Writesonic](https://writesonic.com/blog/ai-citation-sources-shifted) (vende otimização para IA) repetiu os mesmos prompts em dois períodos, somando 879.901 respostas de nove motores, e mediu quantas citavam o Reddit. Os períodos vão de 17/3 a 17/6 e de 19/8 a 19/11:

| Motor | mar–jun/2026 | ago–nov/2026 |
|---|---|---|
| AI Overviews (Google) | 23,4% | 22,7% |
| AI Mode (Google) | 24,7% | 16,3% |
| Perplexity | 19,5% | 9,0% |
| ChatGPT | 22,5% | **1,6%** |
| Gemini | 4,5% | 2,9% |

O Grok foi de 54,2% em março para 0,3% em agosto.

Outras medições usam métricas diferentes, então compare a direção, não os valores:

| Fonte | O que mede | Resultado |
|---|---|---|
| [AirPulse](https://airpulse.ai/research/reddit-citation-share-drop-chatgpt-august-2026) (vende monitoramento de IA), 20/08/2026 | Fatia das URLs citadas, antes e depois de meados de agosto; no ChatGPT, 22 registros de marca | ChatGPT 2,06% → 0,29%; Google AI 2,25% → 1,59%; Gemini 1,09% → 0,93%; Perplexity 2,96% → 2,92%. No ChatGPT, 14 dos 22 registros caíram, sem significância estatística (p = 0,064). Causa não demonstrada |
| [Semrush](https://www.semrush.com/blog/reddits-citations-in-chatgpt-fall/) com dado da Promptwatch (ambas vendem ferramentas), 26/08/2026 | Fatia das citações, 14 a 17/08 | ChatGPT 3,8% → 0,5%; AI Overviews −11%; AI Mode −31%. A Promptwatch chama o dado de provisório |
| [BrightEdge](https://brightedge.com/resources/weekly-ai-search-insights/reddit-breakout-year-search-visibility-33x-footprint-expansion) (vende SEO), 13/08/2026 | Citações em IA de fevereiro a julho | Alta de cerca de 84%; 88% das citações do Reddit estavam no AI Overviews |

- **Alta e queda convivem:** a BrightEdge mede até julho, e a queda no ChatGPT é de agosto.
- **Conflito real:** o Perplexity ficou estável para a AirPulse em agosto e caiu pela metade para a Writesonic, que data a queda no fim de setembro (de 11,6% para 7,1%).

### Fim do acesso público aos dados

O Reddit anunciou em 30/09/2026 o fim da API pública, a porta por onde programas leem o site ([TechCrunch](https://techcrunch.com/2026/09/30/reddit-is-killing-rss-feeds-ending-public-api-access-because-of-ai-bots/), [PPC Land](https://ppc.land/reddit-to-halt-public-data-api-access-in-march-2027-as-14-000-apps-register/)):

| Data | O que acontece |
|---|---|
| 31/10/2026 | Fim dos pedidos novos de acesso |
| 13/11/2026 | RSS encerrado |
| 12/01/2027 | Apps sem registro começam a perder acesso |
| março/2027 | Fim do acesso público, inclusive para app registrado que não migrou para o Devvit nem tem acordo escrito |

A mudança atinge monitoramento, pesquisa e assistentes de IA. O Old Reddit, a interface antiga, seria restrito nos meses seguintes ao anúncio a quem a usou nos últimos seis meses; não verificamos se já foi. O efeito nas ferramentas está na [apêndice de táticas](apendice-taticas-casos-e-anuncios.md#5-ferramentas-e-março-de-2027).

## 8. Público e Brasil

**No mundo**, no 3º trimestre de 2026, segundo a [carta à SEC](https://www.sec.gov/Archives/edgar/data/0001713445/000171344526000114/exhibit992q326.htm):

| Grupo | Usuários | Variação anual |
|---|---|---|
| Ativos por dia | 130,3 milhões | +12% |
| Ativos por semana | 515,2 milhões | +16% |
| Por dia, Estados Unidos | 50,7 milhões | −2% |
| Por dia, outros países | 79,6 milhões | +24% |
| Por dia, sem login / com login | 76,8 milhões / 53,5 milhões | +17% / +7% |

O Reddit planeja exigir login: a carta fala ora em experiência principalmente logada, ora só logada. Os testes ocorrem em mercados selecionados fora dos EUA no 4º trimestre; o trecho que lemos não diz quais.

**Nos Estados Unidos**, 26% dos adultos usam o Reddit, com mais homens e mais gente com diploma superior ([Pew, 2025](https://www.pewresearch.org/internet/2025/11/20/americans-social-media-use-2025/)). **Conflito:** um resumo de busca do gráfico do Pew dá 18%. Pode ser edição anterior; não conferimos.

**No Brasil:**

- **Crescimento, no 1º trimestre de 2025:** recorde e alta de quase 80% em um ano nos usuários **diários** ([Social Media Today](https://www.socialmediatoday.com/news/reddit-adds-users-revenue-q1-2025/746960/)); alta de 95% nos ativos **por semana**, dado enviado pelo Reddit à [Exame](https://exame.com/tecnologia/novo-orkut-rede-social-quer-conquistar-o-brasil-com-foruns-que-vao-de-golpe-a-concursos-publicos/). São medidas diferentes, não um conflito. Brasil, França e Espanha somaram metade da expansão internacional recente, segundo a [InfoMoney](https://www.infomoney.com.br/colunistas/eduardo-mendes/a-aposta-do-reddit-transformar-conversas-de-nicho-em-um-novo-mercado-de-publicidade/) (21/01/2026), que não informa o período.
- **Alcance de anúncios:** 17,8 milhões de pessoas, ou 10,0% de quem tem 13 anos ou mais, pela ferramenta de anúncios do Reddit ([DataReportal](https://datareportal.com/reports/digital-2027-brazil), 05/11/2026). **Não é número de usuários ativos.** Caiu 10,4% em um ano e 21,1% de julho a outubro de 2026; a DataReportal avisa que queda assim pode ser correção de dados da plataforma, não perda de uso.
- **Uso declarado:** 14,9% dos internautas de 16 anos ou mais disseram ter usado o Reddit no último mês, o 14º lugar entre 15 plataformas (pesquisa da GWI, 2º trimestre de 2026, na mesma página).
- **Usuários ativos:** o Reddit não publica o total do Brasil, ou não achamos.
- **Idade:** 58% entre 18 e 34 anos, número atribuído à Reddit Ads Brasil ([HyTrade](https://hytrade.com.br/por-que-empresas-b2b-devem-usar-o-reddit-em-2025/), não aberta; vende serviço B2B).
- **Tradução automática:** o Brasil foi um dos dois primeiros países a receber, em setembro de 2024. Traduz posts e comentários, com rótulo e opção de ver o original ([How-To Geek](https://www.howtogeek.com/reddit-automatic-translation-rollout/)). Não achamos se as páginas traduzidas aparecem bem no Google.

**Inferência:** a tradução permite que um brasileiro leia, em português, uma conversa em inglês sobre reuniões, e o contrário. Ela não muda as regras nem a cultura da comunidade.

## 9. Linha do tempo de 2026

| Mês | Mudança |
|---|---|
| Março | Verificação humana e rótulo [App]; Reddit Pro abre para veículos de mídia |
| Maio | Answers entra na busca principal; novo guia do CONAR |
| Julho | Selo verificado para empresas, em beta; ofensiva contra menções plantadas com IA |
| Agosto | Rules Hub e plano de depender menos de karma; citações no ChatGPT despencam |
| Setembro | Conta chamada a provar que é humana sai das recomendações; anúncio do fim da API |
| Outubro | Best aparece como padrão nas comunidades (troca entre 9/8 e 28/10); teste da pausa de 12 h por conteúdo repetido; queda de busca se agrava; fim dos pedidos de API |
| Novembro | RSS encerrado |
| Dezembro | Visibilidade no Google cai 20% em três semanas; contrato com o Google entra nos 120 dias finais; Popular usa o país do IP |

A divisão do feed em For You e Following aparece como teste em setembro e consta da carta de 29/10. As fontes divergem sobre a remoção do r/all, entre dezembro de 2025 e abril de 2026 (só em resumos de busca, não abertos).

## 10. Mito e evidência

| Mito | O que a evidência mostra |
|---|---|
| "9:1 é regra oficial" | Aplicação no site inteiro teria acabado em 2017 (fonte não aberta); hoje é norma de comunidade |
| "O algoritmo é a fórmula pública do Hot" | O código vai até 2015; Best de comunidade e For You não têm fórmula publicada |
| "Muito karma resolve" | Filtros pesam histórico e conta, e o Reddit diz que o peso do karma pode diminuir |
| "IA é proibida no Reddit" | Não no site inteiro; há verificação humana, antispam e regras por comunidade |
| "Plantar menções garante citação no ChatGPT" | O Reddit aparece em 1,6% das respostas do ChatGPT (Writesonic) e remove menção plantada |
| "O Reddit sumiu das IAs" | Segue em cerca de 23% das respostas do AI Overviews (Writesonic) |
| "O Reddit só cresce no Google" | Queda declarada à SEC e medida em dezembro de 2026 |
| "Existe um melhor horário universal" | Os estudos se contradizem |
| "O Reddit é só em inglês" | Há tradução para o português e comunidades brasileiras |
| "Selo verificado dá alcance" | Não daria tratamento especial no feed (fonte não aberta) |

## 11. O que ficou sem resposta

| Pergunta | Por que falta |
|---|---|
| Texto vigente das regras de spam, IA e shadowban | A central de ajuda recusa acesso automático. Fica como limite desta pesquisa |
| Como Best e Rising ordenam hoje | O Reddit não publicou, ou não achamos |
| Requisitos para criar um subreddit | Nenhuma fonte aberta os trazia |
| Mensagem que convence moderador | Nenhuma fonte com resultado |
| Total oficial de usuários ativos e perfil dos brasileiros | Há alcance de anúncios e uso declarado em pesquisa; o total de ativos não apareceu, e o perfil por idade vem de fonte não aberta |
| Desempenho de enquete e chat | Nenhum estudo encontrado |
| Queda de cerca de 20% na exposição a spam | As fontes divergem se a comparação é com o ano ou com o trimestre anterior |
