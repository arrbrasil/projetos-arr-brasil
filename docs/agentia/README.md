# Preparação do agente de IA ARR

## Objetivo

Construir um chatbox que responda perguntas em linguagem natural sobre os documentos públicos dos projetos catalogados no Brasil. A busca deve encontrar dados em textos e imagens de documentos, inclusive carimbos em recibos, e apresentar o documento, a página e o link para conferência.

## Estado desta entrega

Esta etapa prepara o inventário documental auditável; ainda não instala nem publica o chatbox e não afirma que os documentos já foram pesquisados ou lidos. O inventário inicial contém slots marcados como `pesquisa_pendente` e `a_classificar`; um link de registro não conta como documento localizado.

A matriz foi gerada a partir de `data.js` no branch de preparação. No snapshot consultado, havia 88 registros no catálogo e seis famílias documentais por registro, totalizando 528 slots. O recorte deve ser revisto antes da indexação; as categorias permanecem conforme o cadastro atual.

## Custo

A meta registrada é R$ 0: sem API paga, sem faturamento habilitado e sem troca automática para um serviço pago quando a cota gratuita acabar. O candidato técnico em avaliação é Gemini API/File Search no nível gratuito. Esse nível pode usar conteúdo enviado para melhorar produtos e possui cotas e restrições. A decisão final depende da revisão desses termos e de confirmar elegibilidade. Se a cota acabar, o chat deve parar e informar que está temporariamente indisponível.

## Arquivos

- `inventario_busca_documental.csv`: matriz inicial projeto × família documental.
- `../../scripts/gerar_matriz_documental.py`: recria a matriz a partir de `data.js`.
- `REGISTRO_DECISOES.md`: decisões e portões em aberto.

## Estados padronizados

`localizado_e_conferido`, `leitura_ou_ocr_parcial`, `link_listado_arquivo_indisponivel`, `pesquisa_pendente`, `nao_publicado_ou_nao_localizado`, `nao_aplicavel`, `copia_divergente`, `bloqueado_login_ou_protecao`.

Use `nao_publicado_ou_nao_localizado` apenas depois de registrar a fonte consultada e a data da busca. “Não localizado” não significa “inexistente”. Antes de alterar o status, registre o título, período/versão e URL do documento quando houver. O arquivo original deve permanecer imutável; hashes e páginas serão preenchidos durante a coleta autorizada.

## Próximas etapas

1. Revisar universo e aplicabilidade documental.
2. Avaliar e registrar a escolha da API gratuita e do backend, incluindo termos, cotas, elegibilidade e política de dados (G2).
3. Curar piloto com PDFs digitais, PDFs escaneados e um recibo com carimbo; conferir as citações por página e testar quando o agente deve dizer que não consegue ler.
4. Implementar o chatbox, backend protegido e indexação documental; manter a publicação bloqueada até avaliação e aceite.

A interface pública continua funcionando sem o serviço de IA.
