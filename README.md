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
| **Indicadores** | Art. 50, § 2º, I, h. Painel do cliente calculado na hora a partir dos registros, que substitui as abas de resumo da planilha de inventário (contagens por base legal, natureza do dado, área e pontuação de risco), sem fórmulas para manter. **Resumo por área** (operações, dado sensível, risco alto, conservação e titulares de cada área). **Registro**: operações por hipótese legal, natureza do dado (art. 5º, I e II), área, categoria de titular, tipo de tratamento (art. 5º, X), papel do cliente, frequência, meio, sistema, nível de risco, volume de titulares e prazo de conservação. **Segurança e riscos**: riscos por nível inerente e residual, por pontuação e por origem, uso compartilhado por pontuação de risco, forma de envio e frequência, controles ISO/IEC 27001 e índice de atendimento dos sistemas, hospedagem. **Terceiros e plano**: papel, instrumento contratual, verificação, criticidade e situação do plano de ação. Cada item abre a lista já filtrada; exportação em Excel com as abas Indicadores e Resumo por área. Quadros da planilha sem campo correspondente (direção do fluxo, proteção do armazenamento, auditoria do acesso) são cobertos pelos controles ISO/IEC 27001 dos sistemas. |
| **Diagnósticos** | Questionário de maturidade com 31 itens em 8 áreas, cada um com fundamento legal. O cliente pode responder por um link sem login. Gera índice de maturidade, gráfico por área, lista de lacunas, relatório para imprimir/PDF e cria o plano de ação com um clique. |
| **Registro das operações de tratamento (ROPA)** | Art. 37, em abas: **Operações de tratamento** (finalidade, hipótese legal do art. 7º ou do art. 11, operações do art. 5º, X, prazo e fundamento de conservação dos arts. 15 e 16, risco 5 × 5), **Uso compartilhado** (art. 5º, XVI), **Sistemas** e **Operadores e controladores** (arts. 5º, VI e VII, e 39, com o encarregado de cada empresa). **Importa planilha de inventário em Excel** (.xlsx): reconhece colunas de modelos de mercado e grava com os termos da LGPD, com prévia e avisos antes de gravar e sem duplicar. Exporta CSV. |
| **Medidas de segurança dos sistemas** | Art. 46. Cada sistema é avaliado nos 93 controles do Anexo A da ISO/IEC 27001:2022 (referência técnica; títulos resumidos, sem reproduzir a norma): Atende, Em parte, Não atende ou Não se aplica, com a descrição de como é aplicado e o artigo da LGPD relacionado. A importação traz as avaliações da aba de sistemas da planilha; descrições sem situação clara ficam “a classificar”. Em Sistemas › Classificar por planilha, os controles a classificar (ou todos os avaliados) são exportados em .xlsx com a coluna “Sua decisão” em lista suspensa; a planilha preenchida volta com prévia do que muda, avisos e a opção de usar uma coluna “Sugestão” quando a decisão está em branco. |
| **Gestão de operadores** | Arts. 39 e 42. Ficha do operador com **avaliação por questionário** (18 itens: governança, instruções, segurança, incidentes, direitos dos titulares), respondida pelo próprio operador por link público; resultado Aprovado (≥ 80%), Aprovado com ressalvas (60–79%) ou Reprovado; **reavaliação** a cada 12 meses para criticidade alta ou risco alto e 36 meses para os demais (reprovado: 90 dias); **minuta do aditivo de proteção de dados** em 12 cláusulas, pronta para imprimir, e controle das datas de envio e assinatura. Alertas na visão geral do cliente. |
| **Papel do terceiro** | Arts. 5º, VI, VII e XVI, 7º, § 5º, 9º, V, e 42, § 1º, II. Cada empresa que recebe dados é marcada como **operador**, **controlador** (uso compartilhado) ou **controlador conjunto**, com perguntas de apoio para decidir. O papel define o instrumento: aditivo de proteção de dados (operador), **cláusula de uso compartilhado** (controlador) ou **acordo de controladoria conjunta**, cada um com minuta própria para imprimir. A ficha do controlador lista os registros de uso compartilhado com destino a ele. A coluna “Papel” da planilha de importação é lida se existir (padrão: operador). |
| **Mapa de riscos** | Art. 50, § 2º, I, d. Junta num só mapa as análises de risco das operações de tratamento, do uso compartilhado, dos sistemas e dos operadores, mais riscos avulsos (governança, pessoas, ambiente físico). Matriz 5 × 5 inerente e residual com filtro por célula, resposta ao risco (mitigar, transferir, evitar, aceitar), risco residual e **decisão da diretoria**: risco residual acima de baixo só pode ser aceito por ela. A ação de tratamento vai para o plano de ação com um clique. Relatório à diretoria para imprimir, com campo de decisão e assinatura, e exportação em Excel. Alertas na visão geral. |
| **Relatório de impacto** | Arts. 5º, XVII, 10, § 3º, e 38. **Triagem** das operações do registro pelos critérios de alto risco da Res. CD/ANPD nº 2/2022, art. 4º (ao menos um geral e um específico), mais legítimo interesse e dado sensível: alto risco provável, recomendado ou não indicado. O **rascunho é montado com o registro** (natureza, escopo, contexto, finalidade, necessidade, sistemas e medidas de segurança avaliadas, terceiros e uso compartilhado) e já traz riscos sugeridos de um catálogo próprio de 14 riscos aos titulares. Cada risco tem avaliação inerente e residual (5 × 5), medidas adotadas ou planejadas, responsável e prazo. Mostra o que falta para aprovar com base no mínimo do art. 38, parágrafo único; aprovação com **versões** guardadas, medidas planejadas enviadas ao plano, impressão e Word. Alertas na visão geral e revisão nas reavaliações (padrão: 12 meses). |
| **Legítimo interesse** | Arts. 7º, IX, e 10. Avaliação (teste de balanceamento) de cada operação baseada no legítimo interesse, em três fases: **finalidade** (interesse lícito, concreto, finalidade definida, sem dado sensível), **necessidade** (só os dados estritamente necessários, sem meio menos intrusivo, sem outra hipótese mais adequada) e **balanceamento** (expectativa do titular, vulneráveis e relação de emprego, dano, monitoramento, transparência, oposição, segurança). 15 perguntas com justificativa; as que o registro permite deduzir vêm marcadas. Resultado indicado (favorável, favorável com salvaguardas ou desfavorável; resposta impeditiva leva a desfavorável), conclusão e parecer do encarregado, aprovação com versões, salvaguardas enviadas ao plano, impressão e Word. Alertas na visão geral e na ficha da operação; revisão nas reavaliações (padrão: 12 meses). |
| **Transferência internacional** | Arts. 33 a 36; Res. CD/ANPD nº 19/2024. Cadastro de cada envio de dados para outro país: destinatário, países (inclusive de subcontratados), papel, dados, finalidade e **mecanismo do art. 33** (cláusulas-padrão da ANPD, cláusulas específicas, normas corporativas globais, certificação, adequação, consentimento específico, contrato, obrigação legal e demais hipóteses), com orientação de cada um e data do instrumento. **Indícios no registro** (operações marcadas, sistemas com dados fora do Brasil, uso compartilhado com destino no exterior) viram cadastro com um clique, já preenchido. Verificação em 9 perguntas, medidas enviadas ao plano, situação (regular, com pendências, sem mecanismo), impressão e Word. O texto das cláusulas-padrão não é reproduzido: use o oficial da ANPD. Alertas na visão geral e na ficha da operação; revisão nas reavaliações. |
| **Cookies e consentimento** | Arts. 7º, I, 8º e 9º; Guia orientativo da ANPD sobre cookies (2022). Cadastro dos sites do cliente com a **lista de cookies** por categoria (necessários, funcionais, estatísticas, publicidade), fornecedor, duração, finalidade, terceiro e país; cookies conhecidos (Google, Meta, Microsoft, Hotjar, RD Station, HubSpot, YouTube, Cloudflare e outros) são preenchidos sozinhos. **Banner** pronto para instalar com uma linha de script: aceitar e rejeitar com o mesmo destaque, escolha por categoria, botão para mudar a escolha, bloqueio dos scripts não necessários até a permissão e atualização do modo de consentimento do Google. Mudou a lista, sobe a versão e o visitante é consultado de novo. **Registro de cada escolha** (identificador aleatório, versão, categorias, página e navegador resumido, sem IP), aceito só do domínio cadastrado, com exportação em Excel como prova (art. 8º, § 2º). **Política de cookies** publicada e em Word. Revisão anual da lista nas reavaliações; alertas na visão geral, indicadores e relatório mensal. |
| **Ações educativas** | Arts. 41, § 2º, III, e 50. Registro de integrações, reciclagens anuais, treinamentos específicos, palestras e comunicados: áreas atendidas, temas, **pauta sugerida** (com as operações do registro de cada área), instrutor, participantes presentes e ausentes com nota, reafirmação do compromisso de confidencialidade e **avaliação de eficácia** 30 dias depois. **Cobertura das áreas**: cada área do registro precisa de uma ação a cada 12 meses (em dia, vence em breve, vencida, nunca recebeu), com atalho para planejar. Eficácia parcial ou não eficaz vira reforço no plano de ação; "Planejar próxima" cria a reciclagem do ano seguinte. Registro e lista de presença em Word. Entra nas reavaliações, na visão geral, nos indicadores e no relatório mensal. |
| **Documentos** | Arts. 9º, 41 e 50. Biblioteca por cliente com 7 modelos próprios: política de privacidade, termo de consentimento, termos de confidencialidade (colaborador e terceiros), cláusula contratual de proteção de dados, ato de indicação do encarregado e programa de governança em privacidade. A política, o termo de consentimento e o programa são **montados com o registro das operações** (dados, finalidades, bases legais, uso compartilhado, transferência internacional). Campos que faltam ficam marcados como [[a preencher]]. Fluxo rascunho → em revisão → aprovado, com **versões e histórico**, revisão periódica (alerta de revisão vencida na visão geral), edição com pré-visualização, impressão/PDF e download em **Word (.docx)**. |
| **Solicitações de titulares** | Protocolo automático, prazo de 15 dias contado sozinho, registro de resposta ou indeferimento. |
| **Portal do titular** | Página pública por cliente (`/portal/<cliente>`) onde o titular faz o pedido e recebe o protocolo. |
| **Incidentes e não conformidades** | Arts. 48 e 50. Relato por qualquer pessoa (inclusive anônimo) pelo portal, triagem do encarregado (incidente, não conformidade ou não aplicável) e tratamento em **6 fases**. Incidente: identificação, análise, contenção, recuperação, comunicação e lições aprendidas, com a **avaliação de risco ou dano relevante** do art. 5º da Res. CD/ANPD nº 15/2024, contagem dos 3 dias úteis e **minutas** da comunicação à ANPD e do comunicado aos titulares. Não conformidade: relato, classificação, ação imediata (48 h), investigação com 5 porquês (7 dias), ação corretiva (30 dias) e avaliação de eficácia (30 dias); não eficaz volta para a ação corretiva. Ações corretivas e de melhoria vão para o plano de ação. Relatório completo para imprimir, guardado por 5 anos (art. 10). |
| **Relatório do encarregado** | Art. 41, § 2º, e art. 50. Prestação de contas mensal à alta administração, montada com os dados do próprio sistema: resumo, pontos de atenção, requerimentos de titulares (recebidos, respondidos no prazo, tempo médio), incidentes e não conformidades, plano de ação (concluídas e atrasadas), riscos e decisões da diretoria, documentos, operadores, registro das operações e prazos dos próximos 30 dias. Campos de análise do encarregado e próximos passos, marcação de emitido, impressão e download em Word. |
| **Reavaliações** | Art. 50, § 2º, I, h. Tela única, com todos os clientes ativos, das verificações periódicas: operadores (12 ou 36 meses, 90 dias se reprovado), revisão de documentos, diagnóstico de maturidade (12 meses) e registro das operações (cada operação revisada a cada 12 meses). Situação vencida, aguardando resposta, próxima ou em dia; filtros por tipo, cliente e janela (30 a 180 dias). O Painel mostra as vencidas e as dos próximos 60 dias, e a visão geral do cliente avisa do diagnóstico e do registro vencidos. Os prazos são regras do programa, não da lei (`src/lib/reavaliacoes.ts`). |
| **Equipe e acessos** | Art. 46 (acesso só de pessoas autorizadas) e art. 50, § 2º, I. Quatro perfis: **administrador** (tudo, mais equipe e convites), **analista** (todos os clientes, com edição), **somente leitura** (todos os clientes, sem alterar) e **cliente** (só a própria empresa, sem alterar). O administrador convida por link (válido por 14 dias e só para o e-mail convidado), troca perfis e desativa quem sai, sem apagar o que a pessoa fez. A restrição vale em três camadas: telas, servidor (ações bloqueadas para quem só lê) e banco (políticas de RLS da migração 0017). No modo demonstração, o seletor "Ver como" no rodapé da barra lateral troca o perfil para testar. |
| **Histórico de alterações** | Art. 6º, X (responsabilização e prestação de contas). Por cliente: quem incluiu, alterou ou excluiu cada registro, quando e quais campos mudaram (os valores não são guardados), com filtro por tipo e link para a ficha. Gravado no banco por gatilho, então nada escapa. |
| **Revisão do mapa de riscos** | Art. 50, § 2º, I, d e h. Registro da reunião semestral de revisão dos riscos (regra do programa: semestral, com propostas em até 30 dias). Guarda o retrato do mapa na data e compara com a revisão anterior (riscos novos, que pioraram, que melhoraram e que saíram), lista as ocorrências do período, registra participantes, mudanças no período, conclusões, propostas (enviadas ao plano com prazo de 30 dias) e a data de apresentação à diretoria. Ata para imprimir com assinaturas, tabela de evolução entre revisões e alerta de revisão vencida no mapa, na visão geral, nas reavaliações e no relatório do encarregado. |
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
2. No projeto, abra **SQL Editor** e execute, nesta ordem, cada arquivo de `supabase/migrations/` (`0001_...`, `0002_...`, `0003_registro_operacoes.sql`, `0004_gestao_operadores.sql`, `0005_medidas_seguranca.sql`, `0006_documentos.sql`, `0007_riscos.sql`, `0008_ocorrencias.sql`, `0009_relatorio_mensal.sql`, `0010_revisoes_riscos.sql`, `0011_papel_terceiros.sql`, `0012_relatorio_impacto.sql`, `0013_legitimo_interesse.sql`, `0014_transferencia_internacional.sql`, `0015_acoes_educativas.sql`, `0016_cookies_consentimento.sql`, `0017_equipe_acessos.sql`). Quem já tinha rodado as anteriores executa só as novas.
3. Em **Project Settings → API**, copie a *Project URL* e a chave *anon public*.
4. Copie `.env.example` para `.env.local` e preencha as duas variáveis.
5. Reinicie o `npm run dev`. A tela de login aparece; use **Criar conta para a consultoria**.

Dica: em **Authentication → Providers → Email**, desative *Confirm email* só durante os testes. Em produção, deixe ligado: o convite só liga a pessoa à consultoria quando o e-mail cadastrado é o mesmo do convite, e a confirmação garante que ela é dona dele.

Equipe: quem cria a conta pela tela de login abre uma consultoria nova como administrador. Os demais entram pelo link de convite (**Equipe e acessos**). Depois de criar a conta da consultoria, considere desligar *Allow new users to sign up* em **Authentication → Providers → Email** se quiser que só convidados entrem; nesse caso os convites precisam do cadastro ligado no momento do aceite.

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
      equipe/         perfis de acesso e convites
      acesso.ts       quem pode abrir cada tela
      c/[cliente]/    tudo de um cliente: inventário, titulares, incidentes, plano
      acoes.ts        gravações (Server Actions)
    portal/[slug]/    portal público do titular
    login/            entrar e criar conta
    convite/[token]/  aceite público do convite
  componentes/        peças de interface reutilizadas
  lib/
    dados/            acesso aos dados (Supabase ou demonstração)
    lgpd.ts           bases legais, direitos do titular, cálculo de prazos
supabase/migrations/  estrutura do banco
```

## Convenção de nomes

Telas, campos e módulos usam **os termos da LGPD** (Lei 13.709/2018). Quando o mercado usa uma sigla
conhecida, ela pode aparecer entre parênteses, depois do termo legal. Nomes que vêm de planilhas e documentos
de clientes (ex.: "Mapa de Dados", "Fulcro", "Transferências", "DPO") são reconhecidos na importação, mas não
aparecem nas telas. Nomes de marca de outras ferramentas não são usados.

| Termo usado no sistema | Base na LGPD | Nomes comuns em planilhas e no mercado |
|---|---|---|
| Registro das operações de tratamento | Art. 37 | Inventário de dados, ROPA, mapa de dados |
| Operação de tratamento | Art. 5º, X | Processo, atividade |
| Operadores | Arts. 5º, VII, e 39 | Fornecedores |
| Controlador (outro controlador que recebe os dados) | Art. 5º, VI | Parceiro, terceiro |
| Controlador conjunto / acordo de controladoria conjunta | — (termo do guia da ANPD; base no art. 42, § 1º, II) | Joint controller |
| Cláusula de uso compartilhado | — (termo de contrato; base nos arts. 5º, XVI, e 9º, V) | Acordo de compartilhamento de dados |
| Uso compartilhado | Art. 5º, XVI | Transferência externa, compartilhamento |
| Transferência internacional | Art. 33 | — |
| Cookies e consentimento | — (termo técnico; consentimento, arts. 5º, XII, 7º, I, e 8º) | Banner de cookies, CMP |
| Histórico de alterações | — (termo de gestão; base no art. 6º, X) | Trilha de auditoria, log, audit trail |
| Perfis de acesso (administrador, analista, somente leitura, cliente) | — (termos do sistema; controle de acesso do art. 46) | Papéis, roles |
| Ações educativas | Art. 50 (caput) e art. 41, § 2º, III ("orientar os funcionários e os contratados") | Treinamentos, conscientização |
| Encarregado | Arts. 5º, VIII, e 41 | DPO |
| Dado pessoal sensível | Art. 5º, II | Dado sensível |
| Agente de tratamento | Art. 5º, IX | Papel |
| Prazo de conservação | Arts. 15 e 16 | Retenção, temporalidade |
| Requerimentos de titulares | Art. 18, § 3º | Solicitações, DSAR |
| Incidentes de segurança | Art. 48 | Incidentes, violação de dados |
| Comunicação (à ANPD e aos titulares) | Art. 48; Res. CD/ANPD nº 15/2024 | Notificação |
| Encarregado (no tratamento de incidentes) | Art. 41, § 2º | Equipe de resposta, DPO |
| Não conformidade | — (termo ISO; base no art. 50) | Desvio, RNC |
| Lições aprendidas | — (termo de método) | Pós-incidente |
| Relatório do encarregado | — (prática do programa; atividades do art. 41, § 2º) | Relatório mensal do DPO |
| Indicadores | — (termo de gestão; monitoramento contínuo do art. 50, § 2º, I, h) | Dashboard, painel de KPIs |
| Dado pessoal / dado pessoal sensível (natureza do dado) | Art. 5º, I e II | Dado simples, dado crítico |
| Reavaliações (avaliações periódicas) | Art. 50, § 2º, I, h | Revisões periódicas, recertificação |
| Revisão do mapa de riscos | Art. 50, § 2º, I, d e h | Gestão de riscos semestral, análise crítica de riscos |
| Relatório de impacto à proteção de dados pessoais | Arts. 5º, XVII, e 38 | RIPD, DPIA, AIPD |
| Tratamento de alto risco (critérios geral e específico) | — (Res. CD/ANPD nº 2/2022, art. 4º) | — |
| Avaliação de legítimo interesse (teste de balanceamento) | — (termo do guia da ANPD; base nos arts. 7º, IX, e 10) | LIA, teste de proporcionalidade |
| Salvaguardas | — (termo do guia da ANPD; art. 10, § 2º, e art. 7º, IX) | Medidas mitigadoras |
| Mecanismo de transferência internacional | Art. 33; Res. CD/ANPD nº 19/2024 | Base para transferência |
| Verificação da transferência | — (boa prática, não exigida pela LGPD) | TIA (Transfer Impact Assessment) |
| Cláusulas-padrão contratuais | Art. 33, II, b; Res. CD/ANPD nº 19/2024 | SCC |
| Risco inerente e residual | — (termo de gestão de riscos) | — |
| Mapa de riscos (riscos à privacidade) | Art. 50, § 2º, I, d | Mapa de riscos, matriz de riscos |
| Programa de governança em privacidade | Art. 50, § 2º | Manual do sistema de gestão LGPD |
| Acordo / termo de confidencialidade | Arts. 46 e 47 | NDA, acordo de não divulgação |
| Ato de indicação do encarregado | Art. 41 | Nomeação do DPO |

Módulos com sigla de mercado:

| Módulo no sistema | Sigla de mercado | Base na LGPD |
|---|---|---|
| Encarregado | DPO | Art. 41 |
| Registro das operações de tratamento | ROPA | Art. 37 |
| Diagnóstico de maturidade | — | Art. 50 |
| Relatório de impacto | RIPD (DPIA) | Arts. 5º, XVII, e 38 |
| Teste de legítimo interesse | LIA | Arts. 7º, IX, e 10 |
| Avaliação de transferência internacional | TIA | Arts. 33 a 36; Res. CD/ANPD nº 19/2024 |
| Avaliação de impacto algorítmico | AIA | Art. 20 |
| Avaliação de operadores (due diligence) | — | Arts. 39 e 42 |
| Comunicação de incidente | CIS | Art. 48; Res. CD/ANPD nº 15/2024 |
| Registro de não conformidade | RNC | Art. 50 |

## Próximos módulos sugeridos

- Assistente com IA para sugerir hipótese legal e redigir rascunhos de RIPD
