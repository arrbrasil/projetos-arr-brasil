# Registro de decisões — agente IA ARR

Data do registro: 2026-12-15

| ID | Tema | Estado | Registro e fundamento |
|---|---|---|---|
| DEC-001 | Fonte do catálogo inicial | Registrado | Snapshot de `data.js` no branch de preparação; blob SHA `bfd9b3c5e23ed4c7d5d4542d675af17ffb69169d`. Contagem observada: 88 registros. Esta é uma fotografia do catálogo, não uma confirmação de completude dos projetos ARR no Brasil. |
| DEC-002 | Matriz documental inicial | Registrado | Seis famílias do plano, multiplicadas pelos 88 registros (528 slots). Todos iniciados como `pesquisa_pendente` e `a_classificar`; links cadastrais não são tratados como documentos lidos. |
| DEC-003 | Requisito do chatbox | Registrado | Interface de perguntas livres em linguagem natural sobre o acervo indexado; inclui texto e detalhes visuais como data em carimbo de recibo. As respostas apresentam fonte e página, e declaram incerteza se não for possível ler. |
| DEC-004 | Orçamento máximo | Registrado | Preferência da responsável: R$ 0. Não habilitar faturamento nem serviços pagos; ao atingir limite gratuito, o chat informa indisponibilidade temporária, sem migrar para cobrança. |
| DEC-005 | Provedor gratuito e termos | Aprovado pela responsável em 15/12/2026 | A responsável autorizou Gemini API no nível gratuito e aceitou os termos de uso de dados aplicáveis. A documentação informa que conteúdo enviado no nível gratuito pode ser usado para melhorar produtos. Não houve upload nesta etapa. O modelo configurado no código é `gemini-3.5-flash-lite`, com File Search e metadados por projeto. |
| DEC-006 | Hospedagem do backend | Preparado, não implantado | Worker de Cloudflare incluído no branch, planejado para o plano gratuito. Sem segredos ou endpoint público configurado. |
| DEC-007 | Retenção e privacidade | Registrado | O Worker não mantém logs de perguntas/respostas e o identificador de conversa fica somente na memória da página. As perguntas e trechos enviados ainda estão sujeitos aos termos do nível gratuito do Gemini. A interface orienta visitantes a não incluir dados pessoais. |
| DEC-008 | Piloto e leitura de carimbo | Pendente — G3 | Casos de avaliação criados, incluindo a data no carimbo do recibo de listagem da Verra. Requer ingestão do recibo/documentos reais e conferência humana da resposta, da página e do link. |
| DEC-009 | Credencial e acervo | Pendente de configuração | Falta a responsável criar a chave Gemini no nível gratuito, sem associar faturamento, e executar a curadoria/indexação de documentos. A chave deve ser inserida localmente como secret do Worker, nunca em chat ou no Git. |
| DEC-010 | Elegibilidade para publicação pública | Mitigação implementada; avaliação do público ainda pendente | A interface exige confirmação 18+ e finalidade profissional/acadêmica; a confirmação fica somente na sessão e não coleta data de nascimento. Isso explicita o público pretendido, mas não verifica idade nem resolve sozinho a condição dos termos sobre serviços provavelmente acessados por menores. Antes da publicação, avaliar essa probabilidade para o chat público; se for provável, selecionar provedor/arquitetura compatível. Referência: https://ai.google.dev/gemini-api/terms. |

## Entrega no branch

O branch inclui o chatbox no front-end, Worker para consulta com File Search, script de ingestão com SHA-256/metadados e roteiro de avaliação. A interface permanece inativa enquanto `chat-config.js` não apontar ao Worker e o serviço não tiver chave e store configurados. Nenhum PDF foi carregado e nenhum recibo foi avaliado.

## Limites de cobertura

A matriz é um instrumento de planejamento e rastreio. Ela não atesta que cada família documental se aplica a cada estágio nem que as fontes foram consultadas. A curadoria deve classificar aplicabilidade e registrar cada tentativa de busca. O catálogo atual é uma fotografia de 88 registros.
