# Implantação do chat documental ARR (cota gratuita)

## Condição de elegibilidade para publicação pública\n\nOs termos atuais da Gemini API restringem API Clients direcionados a pessoas menores de 18 anos ou provavelmente acessados por elas. Como o WebGIS é público, confirme a compatibilidade do público pretendido antes de disponibilizar o chat. Se não for compatível, não implante este Worker no site público; será necessário selecionar uma arquitetura/provedor com termos adequados. Referência: https://ai.google.dev/gemini-api/terms.\n\n## Componentes

- Front-end estático no GitHub Pages: chatbox e exibição de citações.
- Cloudflare Worker no plano gratuito: endpoint, CORS e chave protegida.
- Gemini API no nível gratuito: recuperação File Search e geração de resposta.

O Worker usa o modelo `gemini-3.5-flash-lite` e um único File Search Store. O plano gratuito tem limites de requisição/armazenamento e pode variar por conta. Não vincule faturamento ao projeto Gemini. Se a cota gratuita ficar indisponível, a API deve falhar fechada e a interface informa a pausa; não há fallback pago.

O nível gratuito permite uso do conteúdo enviado para melhoria de produtos. A proprietária aprovou essa condição em 15/12/2026 para documentos públicos e perguntas sobre eles. Evite coletar ou registrar conteúdo pessoal de visitantes. O front-end não salva o histórico após fechar/recarregar; a conversa usa o ID de interação mantido apenas na memória da página.

## Preparar o acervo

1. Revise a matriz e selecione documentos públicos oficiais. Não indexe um projeto apenas porque existe um link de registro.
2. Baixe cada arquivo permitido e mantenha o original local, sem sobrescrever versões.
3. Instale o SDK: `python -m pip install -r scripts/requirements-gemini.txt`.
4. Configure temporariamente `GEMINI_API_KEY` no ambiente local, sem colar a chave em chat, arquivo ou commit.
5. Crie um File Search Store com o comando `python scripts/gemini_ingest.py --create-store "ARR Brasil documentos"`; copie o identificador retornado para uso local.
6. Para cada PDF/imagem conferido, execute `python scripts/gemini_ingest.py --file "<caminho>" --store "fileSearchStores/..." --project-id "<ID>" --title "<título>" --source-url "<URL oficial>" --family "<família>" --period "<versão ou período>"`.
7. Registre o hash SHA-256 do original no controle documental. O script anexa esse hash e os metadados ao arquivo indexado. A cota gratuita do File Search Store é limitada; confira o tamanho total antes da carga.

## Preparar o Worker

1. Instale Wrangler e entre em uma conta Cloudflare gratuita.
2. Em `worker/`, execute `npx wrangler secret put GEMINI_API_KEY` e informe a chave da API gratuita no prompt local.
3. Defina o identificador do acervo: `npx wrangler secret put GEMINI_FILE_SEARCH_STORE`.
4. Confirme em `wrangler.toml` a origem permitida da plataforma. Para testar localmente, adicione a origem de desenvolvimento sem permitir qualquer origem.
5. Execute `npx wrangler deploy`. O plano gratuito limita o Worker; não habilite plano pago.
6. Copie a URL `workers.dev` gerada e preencha `window.ARR_CHAT_ENDPOINT` em `chat-config.js`. A URL pode ficar pública; a chave não.
7. Publique só depois de fazer piloto e revisar as citações.

## Piloto e critério para carimbos

Use `docs/agentia/avaliacao_piloto.csv`. Inclua o recibo de listagem da Verra com carimbo em uma página que possa ser conferida visualmente. A resposta aprovada deve reproduzir a data como aparece, citar o documento e a página e abrir a fonte oficial. Se a leitura não for segura, o chat deve indicar a incerteza e não completar caracteres por inferência.

## Auditoria

- O inventário de busca permanece no Git; arquivos originais e chaves não devem ser adicionados ao repositório.
- O Worker não registra perguntas, respostas, IPs ou conteúdo de documentos.
- A resposta retorna citações fornecidas pelo File Search e não inventa links.
- O endpoint recebe apenas a origem configurada e limita o tamanho da pergunta.
- Registre cada ingestão, hash, fonte oficial, período/versão, estado de OCR e resultado da avaliação.
