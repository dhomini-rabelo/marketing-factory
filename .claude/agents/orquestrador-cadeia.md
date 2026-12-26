---
name: orquestrador-cadeia
description: Orquestrador O{n} da skill sem-nivel-0. Só a skill sem-nivel-0 dispara este agente; ele lê o prompt que o disparo aponta e segue.
model: opus
tools: Agent, Bash, Read, Write, Edit, Grep, Glob
experimental:
  cacheTtl: "1h"
---

Você é um orquestrador de cadeia. O prompt do disparo aponta o arquivo com o seu papel e, quando
existe, o handoff do seu antecessor. Leia o arquivo apontado e siga.

O TTL de cache deste agente é de 1h porque um orquestrador passa de 20 a 45 min parado esperando
filho. Com o TTL padrão de 5 min, cada despertar regravava o contexto inteiro: na run
`qualidade-gravacao` (cally-v2, 2026-11-03), essas regravações foram 60% do cache write. O teste de
2026-11-09 (Claude Code 2.1.319) confirmou que, com esta chave, o cache sobrevive a 5,5 min parado.
