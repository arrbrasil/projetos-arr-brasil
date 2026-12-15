# Preparação do agente de IA ARR

## Objetivo

O branch prepara um chatbox para responder perguntas em linguagem natural sobre documentos públicos dos projetos ARR catalogados no Brasil. A interface inclui opção de limitar a pergunta a um projeto. A resposta deve apresentar o nome do documento, página e link oficial. O piloto inclui texto de PDFs e conteúdo visual, como a data em carimbo de recibo escaneado.

## Estado desta entrega

O chatbox, o Worker e o script de ingestão foram adicionados ao branch de revisão. O chat ainda não está ativo: falta configurar chave e File Search Store gratuitos, apontar `chat-config.js` à URL do Worker e indexar documentos conferidos. Nenhum documento foi enviado ao Gemini.

O inventário inicial foi gerado a partir de `data.js`: 88 registros e seis famílias por registro (528 slots). A lista preserva as categorias do cadastro (79 ARR, 2 ARR/REDD, 1 ARR/IFM, 1 ALM/ARR, 3 A/R, 1 Reforestation e 1 Ecological Restoration). O levantamento encontrou páginas públicas e listas de arquivos, mas não equivale a acervo completo nem a download dos documentos. Até 15/12/2026, 69 links de arquivos foram vistos em sete páginas SocialCarbon; para 20 projetos Verra, um índice secundário listou 98 nomes de arquivo, ainda sem validação dos links no registro oficial. Consulte `fontes_documentais_por_projeto.csv`, `fontes_documentais_socialcarbon.csv`, `documentos_publicos_socialcarbon.csv` (links diretos aos 69 arquivos) e `documentos_verra_listados_terceiro.csv`. Os demais registros/famílias permanecem pendentes de verificação; itens não listados não são tratados como inexistentes. Nas páginas consultadas, Gold Standard e CDM retornaram erro/inacessibilidade; Cercarbono expôs apenas um invólucro iframe; Isometric e Equitable Earth mostraram seções de documentação sem links de arquivo visíveis na captura. Isso não prova que os arquivos não existam no site.

## Custo e dados

A meta é R$ 0: sem faturamento ativado nem fallback para serviço pago. A responsável autorizou o nível gratuito do Gemini e aceitou seus termos de dados. O conteúdo enviado no nível gratuito pode ser usado para melhorar produtos do Google; a cota e a disponibilidade dependem da conta. Se a API retornar limite ou indisponibilidade, o chat pausa e apresenta essa condição. O chat exige confirmação 18+ e de finalidade profissional/acadêmica, sem coletar data de nascimento. Isso explicita o público pretendido, mas não resolve sozinho a restrição dos termos sobre serviços provavelmente acessados por menores; essa compatibilidade ainda precisa ser avaliada antes da publicação.

## Arquivos de implementação

- `chat.js`, `chat.css`, `chat-config.js`: interface e URL pública do Worker (não contém chave).
- `worker/src/index.js`, `worker/wrangler.toml`: endpoint, CORS e segredos do serviço.
- `scripts/gemini_ingest.py`: cria o store e indexa um documento curado com metadados e hash.
- `IMPLANTACAO_CHATBOX.md`: instruções de preparação e ativação.
- `avaliacao_piloto.csv`: casos de referência, incluindo recibo com carimbo.
- `inventario_busca_documental.csv`: matriz de busca inicial, ainda não preenchida com documentos localizados.

## Critérios do piloto

Cada resposta factual deve indicar fonte e página. O teste do carimbo deve reproduzir somente a data legível, permitir abertura do original e registrar a conferência humana. Se o modelo não recuperar evidência suficiente, deve informar que não encontrou; se o carimbo estiver ilegível, declarar a incerteza.

## Próximas etapas

1. Criar chave Gemini de nível gratuito sem faturamento e criar o File Search Store.
2. Curar e indexar documentos oficiais por projeto, tipo, versão/período; preservar hash e origem.
3. Configurar o Worker no plano gratuito e apontar `chat-config.js` para ele.
4. Executar e registrar o piloto de citações, datas/carimbos, lacunas e limites de cota.
5. Ativar produção somente após revisão do piloto.

A implantação não publica automaticamente a nova versão: este trabalho está em branch e pull request para revisão.
