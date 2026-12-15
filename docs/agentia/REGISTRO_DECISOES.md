# Registro de decisões — agente IA ARR

Data do registro: 2026-12-15

| ID | Tema | Estado | Registro e fundamento |
|---|---|---|---|
| DEC-001 | Fonte do catálogo inicial | Registrado | Snapshot de `data.js` no branch de preparação; blob SHA `bfd9b3c5e23ed4c7d5d4542d675af17ffb69169d`. Contagem observada: 88 registros. Esta é uma fotografia do catálogo, não uma confirmação de completude dos projetos ARR no Brasil. |
| DEC-002 | Matriz documental inicial | Registrado | Seis famílias do plano, multiplicadas pelos 88 registros (528 slots). Todos iniciados como `pesquisa_pendente` e `a_classificar`; links cadastrais não são tratados como documentos lidos. |
| DEC-003 | Requisito do chatbox | Registrado | A interface deve aceitar perguntas em linguagem natural sobre qualquer conteúdo dos documentos catalogados. Casos de aceite incluem localizar dados em texto e ler conteúdo visual em PDFs escaneados, como uma data em carimbo de recibo. Respostas devem mostrar arquivo, página e link; quando a imagem estiver ilegível ou a evidência for insuficiente, informar isso sem adivinhar. |
| DEC-004 | Orçamento máximo | Registrado | Preferência da responsável: R$ 0. Não habilitar faturamento nem serviços pagos; ao atingir limite gratuito, o chat deve informar indisponibilidade temporária, sem migrar automaticamente para cobrança. |
| DEC-005 | Provedor gratuito | Em avaliação — G2 | Candidato técnico: Gemini API no nível gratuito com File Search para recuperação/citações por página e leitura multimodal. O nível gratuito usa conteúdo enviado para melhorar produtos e tem cotas; aceitação desses termos e elegibilidade da conta ainda precisam ser confirmadas. A documentação da API descreve File Search e citações por página: https://ai.google.dev/gemini-api/docs/file-search e termos: https://ai.google.dev/gemini-api/terms. |
| DEC-006 | Hospedagem do backend | Em avaliação — G2 | Candidato: Cloudflare Workers no plano gratuito para proteger a chave e encaminhar chamadas. Confirmar limites vigentes; a cota do backend não cobre eventual cobrança do modelo. |
| DEC-007 | Retenção e privacidade | Pendente — G2 | Minimizar ou não registrar perguntas/respostas no backend; informar que a API gratuita do provedor pode usar conteúdo enviado para melhoria do produto; não solicitar dados pessoais dos visitantes. |
| DEC-008 | Aceite do piloto | Pendente — G3 | Curar casos com PDFs digitais e digitalizados; incluir ao menos um documento com carimbo/data; conferir manualmente resposta, fonte, página e leitura visual. Registrar erros e abstenções antes de ampliar o índice. |

## Limites e estado desta etapa

A matriz é um instrumento de planejamento e rastreio. Ela não atesta que cada categoria documental se aplica a cada estágio nem que as fontes foram consultadas. A curadoria deve classificar aplicabilidade e registrar cada tentativa de busca. Nenhuma chave ou credencial deve ser incluída no repositório. Nenhum documento foi carregado para provedor nesta etapa.
