# Preparação do agente de IA ARR

## Estado desta entrega

Esta etapa prepara o inventário documental auditável para o agente. Ela **não instala nem publica um chatbot** e não afirma que os documentos já foram pesquisados ou lidos. O inventário inicial contém slots de busca marcados como `pesquisa_pendente` e `a_classificar`; um link para o registro não conta como documento localizado.

A matriz foi gerada a partir de `data.js` no branch de preparação. No snapshot consultado, havia 88 registros no catálogo e seis famílias documentais por registro, totalizando 528 slots. O recorte deve ser revisto antes da indexação; as categorias permanecem conforme o cadastro atual.

## Arquivos

- `inventario_busca_documental.csv`: matriz inicial projeto × família documental.
- `../../scripts/gerar_matriz_documental.py`: recria a matriz a partir de `data.js`.
- `REGISTRO_DECISOES.md`: decisões e portões em aberto.

## Estados padronizados

`localizado_e_conferido`, `leitura_ou_ocr_parcial`, `link_listado_arquivo_indisponivel`, `pesquisa_pendente`, `nao_publicado_ou_nao_localizado`, `nao_aplicavel`, `copia_divergente`, `bloqueado_login_ou_protecao`.

Use `nao_publicado_ou_nao_localizado` apenas depois de registrar a fonte consultada e a data da busca. “Não localizado” não significa “inexistente”. Antes de alterar o status, registre o título, período/versão e URL do documento quando houver. O arquivo original deve permanecer imutável; hashes e páginas serão preenchidos durante a coleta autorizada.

## Próximas etapas

1. Revisar o universo e a matriz de aplicabilidade.
2. Decidir fornecedor, transferência de arquivos, retenção e teto de gastos (G2).
3. Curar um piloto com documentos públicos de diferentes estágios e registros que não disponibilizem documentos.
4. Só então implementar backend e busca documental; manter a publicação do chat bloqueada até avaliação e aceite.

A interface pública continua funcionando sem qualquer serviço de IA.
