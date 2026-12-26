-- Views do relatorio (v_r_*). Idempotente. Depende de numeros.sql (v_videos, v_desempenho, v_inscritos, v_canal_mediana)
-- e das tabelas map_marcas e map_temas. Aplicar: python3 criar_views.py --pasta PASTA
-- Video so entra com class_videos.no_tema = 1. idioma = class_videos.idioma_real (nunca o idioma da busca).

drop view if exists v_r_base;
create view v_r_base as
select v.video_id, v.url, v.titulo, v.canal_id, v.canal, v.views, v.data, v.autoria, c.idioma_real as idioma, c.tipo,
       coalesce(m.marca_norm, c.marca_principal) as marca_principal, c.sinal_comercial, c.sinal_trecho,
       v.inscritos, v.inscritos_conferido, v.vezes_a_mediana, v.na_lista
from v_desempenho v
join class_videos c using (video_id)
left join map_marcas m on m.marca = c.marca_principal
where c.no_tema = 1;

drop view if exists v_r_mencoes;
create view v_r_mencoes as
select m.marca_norm as marca, m.natureza_produto, x.tom, b.idioma, b.autoria,
       count(distinct b.video_id) as videos, count(distinct b.canal_id) as canais, sum(b.views) as views_soma
from class_mencoes x join map_marcas m on m.marca = x.marca join v_r_base b using (video_id)
group by m.marca_norm, m.natureza_produto, x.tom, b.idioma, b.autoria;

-- uma linha por afirmacao; para contar videos distintos fora do corte marca x natureza x grupo.
drop view if exists v_r_afirmacoes_base;
create view v_r_afirmacoes_base as
select a.video_id, b.url, b.canal_id, b.idioma, b.autoria, a.natureza, t.grupo, coalesce(m.marca_norm, '(sem marca)') as marca,
       a.afirmacao, a.trecho
from class_afirmacoes a
join v_r_base b using (video_id)
join map_temas t on t.origem = 'afirmacao' and t.tema = a.tema
left join map_marcas m on m.marca = a.marca;

-- videos soma entre idioma e autoria (cada video tem um so de cada); NAO soma entre marca, natureza ou grupo.
drop view if exists v_r_afirmacoes;
create view v_r_afirmacoes as
select marca, natureza, grupo, idioma, autoria, count(distinct video_id) as videos, count(distinct canal_id) as canais,
       count(*) as afirmacoes
from v_r_afirmacoes_base
group by marca, natureza, grupo, idioma, autoria;

-- base de comentarios: um por linha, para conferir e para ler os textos. sobre_o_video = 1 nao fala de produto.
drop view if exists v_r_comentarios_base;
create view v_r_comentarios_base as
select k.video_id, k.n, b.url, b.idioma, b.autoria, k.natureza, t.grupo,
       t.grupo in ('opinião sobre o vídeo', 'pedido de material ou mais vídeos') as sobre_o_video,
       coalesce(m.marca_norm, '(sem marca)') as marca, k.resumo, x.texto, x.likes
from class_comentarios k
join v_r_base b using (video_id)
join comentarios x on x.video_id = k.video_id and x.n = k.n
join map_temas t on t.origem = 'comentario' and t.tema = k.tema
left join map_marcas m on m.marca = k.marca
where coalesce(x.do_dono_do_canal, 0) = 0;

drop view if exists v_r_comentarios_tema;
create view v_r_comentarios_tema as
select natureza, grupo, idioma, sobre_o_video, count(*) as comentarios, count(distinct video_id) as videos, sum(likes) as curtidas
from v_r_comentarios_base group by natureza, grupo, idioma, sobre_o_video;

drop view if exists v_r_comentarios_marca;
create view v_r_comentarios_marca as
select marca, natureza, grupo, idioma, count(*) as comentarios, count(distinct video_id) as videos, sum(likes) as curtidas
from v_r_comentarios_base group by marca, natureza, grupo, idioma;

-- so terceiros. vezes_a_mediana = views do video / mediana da aba /videos do proprio canal.
drop view if exists v_r_tipo_idioma;
create view v_r_tipo_idioma as
with b as (select * from v_r_base where autoria = 'terceiro'),
v as (select tipo, idioma, views, row_number() over (partition by tipo, idioma order by views) rn,
      count(*) over (partition by tipo, idioma) n from b where views is not null),
z as (select tipo, idioma, vezes_a_mediana as x, row_number() over (partition by tipo, idioma order by vezes_a_mediana) rn,
      count(*) over (partition by tipo, idioma) n from b where vezes_a_mediana is not null),
mv as (select tipo, idioma, avg(views) as med from v where rn in ((n+1)/2, (n+2)/2) group by tipo, idioma),
mz as (select tipo, idioma, max(n) as n, avg(x) as med from z where rn in ((n+1)/2, (n+2)/2) group by tipo, idioma)
select b.tipo, b.idioma, count(*) as videos, count(distinct b.canal_id) as canais, mv.med as views_mediana,
       round(mz.med, 2) as vezes_a_mediana_mediana, mz.n as videos_com_base_do_canal
from b left join mv using (tipo, idioma) left join mz using (tipo, idioma)
group by b.tipo, b.idioma;

-- so terceiros. canais NAO soma entre sinais (um canal pode ter mais de um); 'qualquer_sinal' = tudo menos nenhum_sinal.
drop view if exists v_r_sinal_comercial;
create view v_r_sinal_comercial as
with b as (select * from v_r_base where autoria = 'terceiro'),
u as (select sinal_comercial as sinal, idioma, video_id, canal_id, views from b
      union all select 'qualquer_sinal', idioma, video_id, canal_id, views from b where sinal_comercial <> 'nenhum_sinal'
      union all select 'total', idioma, video_id, canal_id, views from b)
select sinal, idioma, count(*) as videos, count(distinct canal_id) as canais, sum(views) as views_soma
from u group by sinal, idioma;

drop view if exists v_r_videos_com_sinal;
create view v_r_videos_com_sinal as
select coalesce(marca_principal, '(sem marca principal)') as marca, idioma, sinal_comercial, sinal_trecho, canal, inscritos,
       inscritos_conferido, views, data, titulo, url
from v_r_base where autoria = 'terceiro' and sinal_comercial <> 'nenhum_sinal'
order by marca, views desc;

drop view if exists v_r_criadores;
create view v_r_criadores as
with b as (select * from v_r_base where autoria = 'terceiro'),
t as (select canal_id, max(canal) as canal, count(*) as videos_no_tema, group_concat(distinct idioma) as idiomas,
      group_concat(distinct nullif(sinal_comercial, 'nenhum_sinal')) as sinal_comercial, sum(views) as views_soma,
      max(data) as ultimo_video_coletado from b group by canal_id),
m as (select b.canal_id, group_concat(distinct p.marca_norm) as marcas, group_concat(distinct p.marca_norm || ':' || x.tom) as tons
      from b join class_mencoes x using (video_id) join map_marcas p on p.marca = x.marca group by b.canal_id)
select t.canal_id, t.canal, 'https://www.youtube.com/channel/' || t.canal_id as url, i.inscritos, i.inscritos_conferido,
       t.videos_no_tema, t.views_soma, t.idiomas, m.marcas, m.tons, t.sinal_comercial, t.ultimo_video_coletado,
       k.tipo_criador, k.nicho, k.mostra_o_rosto_ou_voz, k.sinais_comerciais as canal_sinais_comerciais, k.adequacao_projeto,
       k.motivo, k.evidencia_url
from t left join m using (canal_id) left join v_inscritos i using (canal_id) left join class_canais k using (canal_id);

-- Canais oficiais (aba /videos, ate o limite coletado; data aproximada). A coleta NAO diz se houve anuncio.
-- fora_da_curva = 1 quando views >= 10x a mediana do canal E >= 10x os inscritos do canal. Pode ser anuncio pago, mas tambem
-- tutorial que ranqueia bem na busca: curtidas_por_mil (so nos videos coletados em detalhe; null = sem dado) ajuda a separar.
drop view if exists v_r_oficiais_videos;
create view v_r_oficiais_videos as
select o.marca, d.video_id, 'https://www.youtube.com/watch?v=' || d.video_id as url, d.titulo, d.views, d.duracao,
       d.publicado_aprox, i.inscritos, round(d.views * 1.0 / nullif(m.views_mediana, 0), 1) as vezes_a_mediana,
       case when d.views >= 10 * m.views_mediana and d.views >= 10 * i.inscritos then 1 else 0 end as fora_da_curva,
       round(v.likes * 1000.0 / nullif(v.views, 0), 2) as curtidas_por_mil
from oficiais o join videos_do_canal d using (canal_id)
join v_canal_mediana m using (canal_id) join v_inscritos i using (canal_id)
left join videos v on v.video_id = d.video_id;

drop view if exists v_r_oficiais;
create view v_r_oficiais as
with b as (select marca, fora_da_curva, inscritos, views, duracao, curtidas_por_mil,
      row_number() over (partition by marca, fora_da_curva order by views) rv,
      row_number() over (partition by marca, fora_da_curva order by duracao) rd,
      count(views) over (partition by marca, fora_da_curva) nv, count(duracao) over (partition by marca, fora_da_curva) nd
    from v_r_oficiais_videos)
select marca, fora_da_curva, max(inscritos) as inscritos, count(*) as videos, sum(views) as views_soma,
       avg(case when rv in ((nv+1)/2, (nv+2)/2) then views end) as views_mediana,
       avg(case when rd in ((nd+1)/2, (nd+2)/2) then duracao end) as duracao_mediana_s,
       count(curtidas_por_mil) as videos_com_curtidas, round(avg(curtidas_por_mil), 2) as curtidas_por_mil_media
from b group by marca, fora_da_curva;
