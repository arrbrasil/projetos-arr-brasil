# Análise temporal MapBiomas para projetos ARR

O pacote prepara uma análise anual da cobertura e uso da terra nas 10 geometrias da plataforma classificadas como limite/área de projeto informada. A série da Coleção 11 do MapBiomas Brasil cobre 1985–2025 em mapas anuais de 30 m.

## Arquivos

- `limites_arr_mapbiomas.zip`: shapefile com 10 feições, WGS 84 (EPSG:4326), campo `project_id` e fonte do limite. Envie o ZIP como tabela no Google Earth Engine.
- `analise_temporal_mapbiomas_c11.js`: script para exportar um CSV com área por classe, projeto e ano (hectares e km²).
- `legenda_mapbiomas_c11.csv`: códigos, nomes e cores da legenda da Coleção 11.
- `limites_arr_mapbiomas.geojson`: mesmas geometrias em GeoJSON.

## Como executar

1. Entre no Google Earth Engine Code Editor com uma conta habilitada.
2. No painel **Assets**, selecione **NEW > Table upload** e envie `limites_arr_mapbiomas.zip`.
3. Aguarde o envio do asset e copie o caminho exibido no painel Assets.
4. Abra `analise_temporal_mapbiomas_c11.js`, substitua `ASSET_PATH` pelo caminho copiado e execute o script.
5. No separador **Tasks**, execute a tarefa `mapbiomas_c11_arr_uso_cobertura_1985_2025`. O CSV será gravado no Google Drive conectado, na pasta `MAPBIOMAS-ARR`.
6. Use `project_id`, `year` e `class_name_pt` para filtrar, pivotar e plotar a série temporal. Para visualizar mapas anuais no mapa, use também o toolkit oficial MapBiomas.

## Como interpretar para restauração

A série anual permite acompanhar a mudança da composição de cobertura e uso do solo dentro de cada limite, comparar o período anterior e posterior ao início do projeto e observar a persistência de classes de vegetação nativa, vegetação secundária e usos antrópicos. O módulo oficial de desmatamento e vegetação secundária pode complementar a série de cobertura.

Os limites disponíveis identificam áreas/limites informados nos documentos do projeto; eles não descrevem necessariamente as glebas efetivamente restauradas. Os mapas de cobertura são indicadores de mudança detectada por satélite e não comprovam, sozinhos, plantio, regeneração induzida, sobrevivência de mudas, composição de espécies, qualidade ecológica ou cumprimento de metas. Para estimar restauração, cruze os resultados com polígonos/parcelas das áreas de intervenção, cronogramas e relatórios de monitoramento do projeto.

## Fontes

- MapBiomas Brasil, Cobertura 30 m, Coleção 11: https://brasil.mapbiomas.org/iniciativas-e-produtos/cobertura-e-uso-da-terra/cobertura-30m/cobertura/
- MapBiomas Brasil, Vegetação Secundária anual, Coleção 11: https://brasil.mapbiomas.org/iniciativas-e-produtos/cobertura-e-uso-da-terra/vegetacao-secundaria/anual/
- Assets públicos no Google Earth Engine: https://brasil.mapbiomas.org/downloads/assets-no-google-earth-engine/
- Toolkit oficial MapBiomas para visualização, recorte e exportação: https://github.com/mapbiomas/user-toolkit
- Toolkit oficial de desmatamento e vegetação secundária: https://code.earthengine.google.com/?scriptPath=users%2Fmapbiomas%2Fuser-toolkit%3Amapbiomas-user-toolkit-deforestation-regeneration
- Legenda oficial da Coleção 11: https://github.com/mapbiomas/user-toolkit/blob/master/legend-colors/coverage/brazil-collection-11.0.csv
