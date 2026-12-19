# Gestão LGPD

Sistema para consultorias implantarem e acompanharem a LGPD nos seus clientes.
Cada consultoria tem a sua conta e enxerga só os próprios clientes. Cada cliente tem
inventário de dados, solicitações de titulares, incidentes e plano de ação próprios.

## O que já funciona

| Módulo | O que faz |
|---|---|
| **Painel** | Prazos dos próximos 14 dias de todos os clientes (titulares, ANPD e ações), indicadores e andamento do plano de cada cliente. |
| **Clientes** | Cadastro das empresas atendidas, com encarregado (DPO) e endereço do portal do titular. |
| **Visão geral do cliente** | Indicadores e *pontos de atenção* gerados automaticamente a partir do inventário: falta de DPO, retenção não definida, dado sensível com base legal fora do art. 11 etc. |
| **Diagnósticos** | Questionário de maturidade com 31 itens em 8 áreas, cada um com fundamento legal. O cliente pode responder por um link sem login. Gera índice de maturidade, gráfico por área, lista de lacunas, relatório para imprimir/PDF e cria o plano de ação com um clique. |
| **Inventário de dados (ROPA)** | No modelo do Mapa de Dados Pessoais (MDP), em abas: **Processos** (todos os campos do MDP, bases legais do art. 7º e do art. 11, risco 5 × 5 impacto × probabilidade), **Compartilhamentos** (transferências externas), **Sistemas** e **Fornecedores** (com qualificação e DPO). **Importa a planilha MDP em Excel** (.xlsx): as colunas são reconhecidas pelo título, mostra uma prévia com avisos antes de gravar e não duplica o que já existe. Exporta CSV na ordem de colunas do MDP. |
| **Solicitações de titulares** | Protocolo automático, prazo de 15 dias contado sozinho, registro de resposta ou indeferimento. |
| **Portal do titular** | Página pública por cliente (`/portal/<cliente>`) onde o titular faz o pedido e recebe o protocolo. |
| **Incidentes** | Registro com gravidade e prazo de 3 dias úteis para comunicar a ANPD (Res. CD/ANPD nº 15/2024). |
| **Plano de ação** | Ações com responsável, prazo e prioridade. A situação muda direto na lista. |

## Tecnologia

- **Next.js 16** (React + TypeScript): telas e servidor no mesmo projeto.
- **Supabase** (PostgreSQL): banco, login e isolamento dos dados por consultoria com Row Level Security.
- **Tailwind CSS**, com paleta e tipografia próprias (IBM Plex) definidas em `src/app/globals.css`.

## Rodar na sua máquina

Requisito: Node.js 20 ou mais recente.

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Sem configurar nada, o sistema abre em **modo demonstração**,
com clientes fictícios em memória. Dá para navegar e cadastrar, mas tudo se perde ao reiniciar.

## Ligar ao banco de dados (Supabase)

1. Crie uma conta e um projeto gratuito em https://supabase.com.
2. No projeto, abra **SQL Editor** e execute, nesta ordem, cada arquivo de `supabase/migrations/` (`0001_...`, `0002_...`, `0003_...`). Quem já tinha rodado as anteriores executa só as novas.
3. Em **Project Settings → API**, copie a *Project URL* e a chave *anon public*.
4. Copie `.env.example` para `.env.local` e preencha as duas variáveis.
5. Reinicie o `npm run dev`. A tela de login aparece; use **Criar conta para a consultoria**.

Dica: em **Authentication → Providers → Email**, desative *Confirm email* durante os testes para entrar sem confirmar o e-mail.

## Publicar

O caminho mais simples é a [Vercel](https://vercel.com): importe este repositório e cadastre as
mesmas duas variáveis de ambiente. Cada `git push` gera uma nova versão.

## Organização do código

```
src/
  app/
    (app)/            telas internas (exigem login)
      page.tsx        painel da consultoria
      clientes/       lista e cadastro de clientes
      c/[cliente]/    tudo de um cliente: inventário, titulares, incidentes, plano
      acoes.ts        gravações (Server Actions)
    portal/[slug]/    portal público do titular
    login/            entrar e criar conta
  componentes/        peças de interface reutilizadas
  lib/
    dados/            acesso aos dados (Supabase ou demonstração)
    lgpd.ts           bases legais, direitos do titular, cálculo de prazos
supabase/migrations/  estrutura do banco
```

## Convenção de nomes dos módulos

Os módulos usam os nomes reconhecidos no mercado de privacidade, sempre com o termo em português
ao lado da sigla nas telas. Nomes de marca de outras ferramentas não são usados.

| Módulo no sistema | Sigla de mercado | Base na LGPD |
|---|---|---|
| Encarregado | DPO | Art. 41 |
| Inventário de dados | ROPA | Art. 37 |
| Diagnóstico de maturidade | — | Art. 50 |
| Relatório de impacto | RIPD (DPIA) | Arts. 5º, XVII, e 38 |
| Teste de legítimo interesse | LIA | Arts. 7º, IX, e 10 |
| Avaliação de transferência internacional | TIA | Arts. 33 a 36; Res. CD/ANPD nº 19/2024 |
| Avaliação de impacto algorítmico | AIA | Art. 20 |
| Avaliação de fornecedores (due diligence) | — | Arts. 39 e 42 |
| Comunicação de incidente | CIS | Art. 48; Res. CD/ANPD nº 15/2024 |
| Registro de não conformidade | RNC | Art. 50 |

## Próximos módulos sugeridos

- Novos questionários no mesmo mecanismo (`src/lib/questionarios/modelos.ts`): avaliação de fornecedores, diagnóstico por setor, LIA, TIA e RIPD
- Políticas e documentos com versionamento
- Banner de cookies e registro de consentimentos
- Treinamentos com certificado
- Assistente com IA para sugerir base legal e redigir rascunhos de RIPD
