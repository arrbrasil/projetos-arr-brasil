// Análise temporal de uso e cobertura da terra para limites ARR
// MapBiomas Brasil, Coleção 11, bandas anuais 1985–2025
// Antes de executar: envie limites_arr_mapbiomas.zip como tabela (Asset)
// no Google Earth Engine e substitua ASSET_PATH pelo caminho exibido no painel Assets.

var ASSET_PATH = 'projects/SEU_PROJETO/assets/limites_arr_mapbiomas';
var projects = ee.FeatureCollection(ASSET_PATH);
var mapbiomas = ee.Image(
  'projects/mapbiomas-public/assets/brazil/lulc/collection11/mapbiomas_brazil_collection11_coverage_v3'
);
var years = ee.List.sequence(1985, 2025);

// Classes da legenda oficial da Coleção 11 traduzidas para facilitar a leitura.
var labels = ee.Dictionary({
  '3':'Formação florestal','4':'Formação savânica','5':'Mangue','6':'Floresta alagável',
  '7':'Savana alagada','9':'Silvicultura','11':'Campo alagado e área pantanosa',
  '12':'Formação campestre','15':'Pastagem','20':'Cana-de-açúcar','21':'Mosaico de usos',
  '23':'Praia, duna e areal','24':'Área urbanizada','25':'Outras áreas não vegetadas',
  '29':'Afloramento rochoso','30':'Mineração','31':'Aquicultura','32':'Apicum',
  '33':'Rio, lago e oceano','35':'Dendê','39':'Soja','40':'Arroz','41':'Outras lavouras temporárias',
  '46':'Café','47':'Citrus','48':'Outras lavouras perenes','49':'Restinga arborizada',
  '50':'Restinga herbácea','62':'Algodão (beta)','75':'Usina fotovoltaica (beta)',
  '77':'Mosaico de agricultura e pastagem','84':'Marisma'
});

// Cada linha corresponde a um projeto, ano e classe; a área é expressa em hectares.
var annualTables = ee.FeatureCollection(years.map(function(year) {
  year = ee.Number(year);
  var classImage = mapbiomas.select(ee.String('classification_').cat(year.format('%d')))
    .rename('class');
  var areaAndClass = ee.Image.pixelArea().divide(10000).rename('area_ha')
    .addBands(classImage);

  return projects.map(function(project) {
    var result = areaAndClass.reduceRegion({
      reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'class'}),
      geometry: project.geometry(),
      scale: 30,
      maxPixels: 1e13,
      tileScale: 4
    });
    var groups = ee.List(ee.Algorithms.If(result.contains('groups'), result.get('groups'), []));
    return ee.FeatureCollection(groups.map(function(group) {
      group = ee.Dictionary(group);
      var code = ee.Number(group.get('class')).format('%d');
      var area = ee.Number(group.get('sum'));
      return ee.Feature(null, {
        project_id: project.get('project_id'),
        year: year,
        class_code: code,
        class_name_pt: labels.get(code, 'Classe não identificada na legenda'),
        area_ha: area,
        area_km2: area.divide(100)
      });
    }));
  }).flatten();
})).flatten();

Export.table.toDrive({
  collection: annualTables,
  description: 'mapbiomas_c11_arr_uso_cobertura_1985_2025',
  folder: 'MAPBIOMAS-ARR',
  fileNamePrefix: 'mapbiomas_c11_arr_area_anual_1985_2025',
  fileFormat: 'CSV',
  selectors: ['project_id','year','class_code','class_name_pt','area_ha','area_km2']
});

// Visualização para conferir as geometrias antes da exportação.
Map.addLayer(projects, {color: 'f28e2b'}, 'Limites de projeto disponibilizados');
Map.centerObject(projects, 5);
print('Limites incluídos:', projects.size());
print('Prévia da tabela de área por classe e ano:', annualTables.limit(20));
