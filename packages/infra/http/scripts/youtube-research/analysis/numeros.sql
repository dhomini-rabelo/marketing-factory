-- Medianas por window function. Datas: videos.publicado e exata; videos_do_canal.publicado_aprox e APROXIMADA.
-- videos_do_canal = so a aba /videos (sem Shorts e lives), ate 30 por canal de terceiro.
drop view if exists v_ref;
create view v_ref as select max(date(coletado_em)) as ref from videos;

-- Inscritos: UNICA fonte para todas as views. canais vale sempre que existir. Sem linha em canais, vale videos so se >= 1000:
-- abaixo disso o numero pode ser um "K" cortado na coleta (86K -> 86), entao sai null com inscritos_conferido = 0.
drop view if exists v_inscritos;
create view v_inscritos as
with v as (select canal_id, max(inscritos) as inscritos from videos where canal_id is not null group by canal_id),
ids as (select canal_id from v union select canal_id from canais where canal_id is not null)
select i.canal_id,
       coalesce(k.inscritos, case when v.inscritos >= 1000 then v.inscritos end) as inscritos,
       case when k.inscritos is not null or v.inscritos >= 1000 then 1 else 0 end as inscritos_conferido,
       case when k.inscritos is not null then 'canais' when v.inscritos >= 1000 then 'videos' end as inscritos_fonte
from ids i left join canais k on k.canal_id = i.canal_id left join v on v.canal_id = i.canal_id;

drop view if exists v_videos;
create view v_videos as
select v.video_id, 'https://www.youtube.com/watch?v=' || v.video_id as url, v.titulo, v.canal_id, v.canal, v.views, v.likes,
       v.n_comentarios, n.inscritos, v.duracao,
       substr(v.publicado,1,4) || '-' || substr(v.publicado,5,2) || '-' || substr(v.publicado,7,2) as data,
       substr(v.publicado,1,4) as ano, coalesce(c.idioma_real, s.idioma) as idioma, s.grupo, o.marca as marca_oficial,
       case when o.marca is not null then 'oficial' else coalesce(c.autoria, 'terceiro_nao_classificado') end as autoria, c.no_tema,
       n.inscritos_conferido
from videos v
left join v_inscritos n on n.canal_id = v.canal_id
left join selecao s on s.tipo = 'video' and s.chave = v.video_id
left join oficiais o on o.canal_id = v.canal_id
left join class_videos c on c.video_id = v.video_id
where v.canal_id is not null; -- linha sem canal e playlist ou canal, sem dado nenhum

-- terceiros: fora os oficiais; depois da classificacao saem tambem concorrentes da categoria e no_tema=0
drop view if exists v_terceiros;
create view v_terceiros as select * from v_videos
where autoria in ('terceiro', 'terceiro_nao_classificado') and coalesce(no_tema, 1) = 1;

drop view if exists v_video_marca;
create view v_video_marca as
select 'grupo_da_busca' as criterio, chave as video_id, grupo as marca from selecao where tipo = 'video' and grupo <> 'categoria'
union all select 'titulo', video_id, marca from mencoes_texto where no_titulo = 1
union all select 'texto', video_id, marca from mencoes_texto
union all select 'classificacao', video_id, marca from class_mencoes;

drop view if exists v_marca_idioma_ano;
create view v_marca_idioma_ano as
with b as (select m.criterio, m.marca, t.idioma, t.ano, t.canal_id, t.views,
      row_number() over (partition by m.criterio, m.marca, t.idioma, t.ano order by t.views) rn,
      count(*) over (partition by m.criterio, m.marca, t.idioma, t.ano) n
    from v_video_marca m join v_terceiros t using (video_id))
select criterio, marca, idioma, ano, count(*) as videos, count(distinct canal_id) as canais, sum(views) as views_soma,
       avg(case when rn in ((n+1)/2, (n+2)/2) then views end) as views_mediana
from b group by criterio, marca, idioma, ano;

drop view if exists v_marca_idioma;
create view v_marca_idioma as
with b as (select m.criterio, m.marca, t.idioma, t.canal_id, t.views,
      row_number() over (partition by m.criterio, m.marca, t.idioma order by t.views) rn,
      count(*) over (partition by m.criterio, m.marca, t.idioma) n
    from v_video_marca m join v_terceiros t using (video_id))
select criterio, marca, idioma, count(*) as videos, count(distinct canal_id) as canais, sum(views) as views_soma,
       avg(case when rn in ((n+1)/2, (n+2)/2) then views end) as views_mediana
from b group by criterio, marca, idioma;

drop view if exists v_canais_oficiais;
create view v_canais_oficiais as
with b as (select o.marca, o.canal_id, d.views, d.duracao, d.publicado_aprox,
      julianday((select ref from v_ref)) - julianday(d.publicado_aprox) as dias,
      row_number() over (partition by o.marca order by d.views) rv,
      row_number() over (partition by o.marca order by d.duracao) rd,
      count(d.views) over (partition by o.marca) nv, count(d.duracao) over (partition by o.marca) nd
    from oficiais o join videos_do_canal d using (canal_id))
select b.marca, 'https://www.youtube.com/channel/' || b.canal_id as url, i.inscritos, count(*) as videos_na_lista,
       c.n_videos as videos_no_sobre, sum(dias <= 30) as videos_30d, sum(dias <= 90) as videos_90d, sum(dias < 365) as videos_365d,
       avg(case when rv in ((nv+1)/2, (nv+2)/2) then b.views end) as views_mediana, max(b.views) as views_max,
       avg(case when rd in ((nd+1)/2, (nd+2)/2) then b.duracao end) as duracao_mediana_s,
       'so aba /videos (sem Shorts e lives); data aproximada ("ha 1 ano" fica fora de 365d)' as ressalva,
       i.inscritos_conferido
from b join canais c using (canal_id) join v_inscritos i using (canal_id) group by b.marca;

drop view if exists v_oficiais_top10;
create view v_oficiais_top10 as
with b as (select o.marca, d.video_id, d.titulo, d.views, d.duracao, d.publicado_aprox,
      row_number() over (partition by o.marca order by d.views desc) as ranking
    from oficiais o join videos_do_canal d using (canal_id))
select marca, ranking, titulo, views, duracao, publicado_aprox, 'https://www.youtube.com/watch?v=' || video_id as url
from b where ranking <= 10;

drop view if exists v_canal_mediana;
create view v_canal_mediana as
with b as (select canal_id, views, row_number() over (partition by canal_id order by views) rn,
      count(*) over (partition by canal_id) n from videos_do_canal where views is not null)
select canal_id, n as n_lista, avg(case when rn in ((n+1)/2, (n+2)/2) then views end) as views_mediana, max(views) as views_max
from b group by canal_id;

drop view if exists v_desempenho;
create view v_desempenho as
select v.video_id, v.url, v.titulo, v.canal, v.canal_id, v.autoria, v.no_tema, v.grupo, v.idioma, v.data, v.duracao, v.views,
       m.n_lista, m.views_mediana as mediana_do_canal,
       round(v.views * 1.0 / nullif(m.views_mediana, 0), 2) as vezes_a_mediana,
       v.inscritos, round(v.views * 1.0 / nullif(v.inscritos, 0), 2) as views_por_inscrito,
       exists (select 1 from videos_do_canal d where d.canal_id = v.canal_id and d.video_id = v.video_id) as na_lista,
       v.inscritos_conferido
from v_videos v left join v_canal_mediana m using (canal_id);

drop view if exists v_criadores;
create view v_criadores as
with t as (select canal_id, max(canal) as canal, count(*) as videos_no_tema, sum(no_tema is not null) as videos_classificados,
      group_concat(distinct idioma) as idiomas, sum(views) as views_soma,
      sum(case when likes is not null then likes + coalesce(n_comentarios, 0) end) * 1.0
        / nullif(sum(case when likes is not null then views end), 0) as engajamento
    from v_terceiros group by canal_id),
marcas as (select x.canal_id,
      group_concat(distinct case when m.criterio = 'titulo' then m.marca end) as marcas_no_titulo,
      group_concat(distinct case when m.criterio = 'texto' then m.marca end) as marcas_no_texto,
      group_concat(distinct case when m.criterio = 'classificacao' then m.marca end) as marcas_classificadas
    from v_terceiros x join v_video_marca m using (video_id) group by x.canal_id),
ritmo as (select canal_id, count(*) as n_lista, max(publicado_aprox) as ultimo_aprox,
      round(count(*) / max(1.0, (julianday((select ref from v_ref)) - julianday(min(publicado_aprox))) / 30.44), 2) as videos_por_mes
    from videos_do_canal where publicado_aprox is not null group by canal_id)
select t.canal_id, t.canal, 'https://www.youtube.com/channel/' || t.canal_id as url, t.videos_no_tema, t.videos_classificados,
       m.marcas_no_titulo, m.marcas_no_texto, m.marcas_classificadas, t.idiomas,
       i.inscritos,
       case when i.inscritos is null then null when i.inscritos < 10000 then 'nano'
            when i.inscritos < 100000 then 'micro' when i.inscritos <= 500000 then 'medio'
            else 'grande' end as faixa,
       c.pais, r.videos_por_mes, r.ultimo_aprox, r.n_lista, t.views_soma, round(t.engajamento, 4) as engajamento,
       k.tipo_criador, k.adequacao_projeto, k.motivo, k.evidencia_url, i.inscritos_conferido
from t left join marcas m using (canal_id) left join canais c using (canal_id) left join v_inscritos i using (canal_id)
left join ritmo r using (canal_id) left join class_canais k using (canal_id);

drop view if exists v_sugestoes;
create view v_sugestoes as select idioma, termo, posicao, sugestao from sugestoes;

drop view if exists v_busca_top5;
create view v_busca_top5 as
select b.id as busca_id, b.termo, b.idioma, b.filtro, b.grupo, b.marca, r.posicao, r.tipo, r.canal, r.canal_id, r.titulo, r.views,
       case when r.video_id is not null then 'https://www.youtube.com/watch?v=' || r.video_id
            else 'https://www.youtube.com/channel/' || r.canal_id end as url,
       case when o.marca is not null then 'oficial'
            when k.tipo_criador = 'empresa_da_categoria'
              or exists (select 1 from videos v join class_videos c using (video_id)
                         where v.canal_id = r.canal_id and c.autoria = 'concorrente_da_categoria') then 'categoria'
            when k.canal_id is not null
              or exists (select 1 from videos v join class_videos c using (video_id)
                         where v.canal_id = r.canal_id and c.autoria = 'terceiro') then 'terceiro'
            else 'terceiro_nao_classificado' end as ocupante,
       o.marca as marca_oficial
from buscas b join resultados_busca r on r.busca_id = b.id
left join oficiais o on o.canal_id = r.canal_id
left join class_canais k on k.canal_id = r.canal_id
where r.posicao <= 5 and (r.video_id is null or length(r.video_id) = 11); -- playlist fora

drop view if exists v_busca_ocupacao;
create view v_busca_ocupacao as
select idioma, grupo, tipo, ocupante, count(*) as posicoes, count(distinct busca_id) as buscas, count(distinct canal_id) as canais
from v_busca_top5 group by idioma, grupo, tipo, ocupante;
