# Changelog — agente IA ARR

## 2026-12-15 · Inventário e protótipo do chatbox

- Criada matriz inicial de busca por projeto e família documental: 528 slots pendentes.
- Registrado o requisito do chatbox com perguntas em linguagem natural, fontes/páginas e caso visual de data em carimbo.
- Adicionada interface de chat com filtro opcional por projeto, renderização segura de texto e citações clicáveis.
- Adicionado Worker que consulta Gemini File Search, filtra por metadado do projeto, restringe CORS, não grava perguntas e pausa na indisponibilidade/cota.
- Adicionado script para criar store e indexar PDF/imagem curado com SHA-256 e metadados de origem.
- Criados roteiro de implantação gratuita e planilha de casos do piloto.
- Nenhuma credencial foi incluída; nenhum PDF foi carregado; Worker e chat ainda não foram implantados.
