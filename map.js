let ARR_MAP=null,OVERVIEW_DATA=null,SELECTED_LAYER=null,CONFIRMED_MARKERS=null,OTHER_MARKERS=null,DOCUMENT_MARKERS=null,BASE_LAYER=null,BIOMES_LAYER=null,MAP_BASELAYERS={},ACTIVE_PROJECT_ID='',MAPBIOMAS_LAYER=null,MAPBIOMAS_TIMER=null,MAPBIOMAS_SEQUENCE=0,MAPBIOMAS_REQUEST_KEY='';
const DETAIL_CACHE=new Map();let PREVIOUS_MAP_VIEW=null,OVERVIEW_KEY=null,INITIAL_MAP_FIT=false;
const MAPBIOMAS_PRODUCTS={
 coverage:{label:'Uso e cobertura',min:1985,max:2025,opacity:.22,subthemeKey:'coverage_coverage-30m-droufo',legendKey:'coverage-bypu14',pixelValues:[3,6,4,7,5,49,12,77,11,84,50,32,29,15,39,20,40,62,41,46,47,35,48,9,21,23,24,30,75,91,25,33,31]},
 secondary:{label:'Regeneração anual para vegetação secundária',min:1987,max:2023,opacity:.78,subthemeKey:'secondary-vegetation-copy-t41ydh_annual-5plvd6',legendKey:'vegetacao-secundaria-2a3042bf-fbb5-40f3-8e67-a9bd9712b87f',pixelValues:[5]}
};
const MAP_PROJECTS=()=>PROJECTS;
function mapEsc(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function projectById(id){return PROJECTS.find(p=>String(p.id)===String(id))}
function featureId(feature){return String(feature?.properties?.projectId||'')}
function featureClass(feature){const c=feature?.properties?.geometryClass;return c==='confirmed'?'confirmed':c==='document-point'?'document':'other'}
function geometryProjects(data){return new Set((data?.features||[]).map(featureId).filter(Boolean))}
function projectLabel(id){const p=projectById(id);return p?`${p.id} — ${p.name}`:`Projeto Verra ${id}`}
function setMapStatus(text,kind=''){const el=document.getElementById('mapStatus');if(el){el.textContent=text;el.className=`mapStatus ${kind}`.trim()}}
async function fetchJson(url){const response=await fetch(url,{cache:'force-cache'});if(!response.ok)throw new Error('Arquivo geográfico indisponível');return response.json()}
async function fetchGzipJson(url){const response=await fetch(url,{cache:'force-cache'});if(!response.ok)throw new Error('Arquivo geográfico indisponível');if(typeof DecompressionStream!=='function')throw new Error('Navegador sem suporte à descompactação');const stream=response.body.pipeThrough(new DecompressionStream('gzip'));return new Response(stream).json()}
async function loadBoundary(id){
 const account=spatialInfo[id]?.account&&$('account').checked;const key=String(id)+(account?'_conta':'');if(DETAIL_CACHE.has(key))return DETAIL_CACHE.get(key);
 const point=OVERVIEW_DATA.features.find(f=>featureId(f)===String(id)),files=account?[spatialInfo[id].account]:point?.properties?.assetFiles||[];
 setMapStatus(`Carregando a geometria do projeto ${key}…`,'loading');
 const request=Promise.all(files.map(file=>fetchGzipJson(`${file}?v=25`))).then(parts=>({type:'FeatureCollection',features:parts.flatMap(part=>part.features||[])})).catch(error=>{DETAIL_CACHE.delete(key);throw error});
 DETAIL_CACHE.set(key,request);return request;
}
function geometryTitle(geo){if(geo==='Área/limite informado na documentação')return 'Área/limite informado na documentação';if(geo==='Polígono histórico')return 'Polígono histórico';if(geo==='Outra geometria')return 'Geometria associada, função não confirmada';if(geo==='Regional')return 'Referência regional';return geo||'Geometria sem classificação'}
function geometryExplanation(geo){if(geo==='Área/limite informado na documentação')return 'O polígono representa a área ou o limite informado na documentação disponível. Ele não comprova, por si só, a área efetivamente plantada ou restaurada.';if(geo==='Polígono histórico')return 'Polígono histórico de fonte secundária; não representa um limite atual confirmado do projeto.';if(geo==='Outra geometria')return 'A fonte contém uma geometria associada, mas sua função como área do projeto ainda não foi confirmada.';if(geo==='Regional')return 'Referência regional; não deve ser interpretada como limite do projeto nem usada para calcular área plantada.';return ''}
function popupHtml(id,feature=null){
 const p=projectById(id),f=OVERVIEW_DATA?.features?.find(x=>featureId(x)===String(id)),confirmed=featureClass(f)==='confirmed',doc=feature?.properties?.geometryClass==='document-point',files=f?.properties?.sourceFiles||[],meta=feature?.properties||{};
 if(!p)return `<strong>Projeto Verra ${mapEsc(id)}</strong>`;
 const location=meta.pointCity ? meta.pointCity+' / '+meta.pointUF : '';
 const point=feature?.geometry?.type==='Point';
 const coords=point?feature.geometry.coordinates:null;
 const polygon=!!feature&&feature.geometry?.type!=='Point';const title=doc?'Ponto documentado':meta.accounting?'Área de contabilização':polygon?(meta.geometryRole||geometryTitle(p.geo)):p.geo;const explanation=polygon?geometryExplanation(p.geo):'';
 const source=doc?meta.documentSource:files.join('; ');
 const note=doc?meta.geometryRole:spatialInfo[id]?.note;
 return `<div class="projectPopup"><small>${mapEsc(p.registry)} ${mapEsc(id)} · ${mapEsc(title)}</small><strong>${mapEsc(p.name)}</strong>
 ${meta.pointLabel?'<span><b>'+mapEsc(meta.pointLabel)+'</b></span>':''}
 ${location?'<span><b>Município do ponto:</b> '+mapEsc(location)+'</span><span>Lat. '+coords[1].toFixed(5)+' · Long. '+coords[0].toFixed(5)+'</span><small>Localização aproximada pela malha do IBGE</small>':''}
 ${explanation?'<span><b>Interpretação da geometria:</b> '+mapEsc(explanation)+'</span>':''}
 ${point&&!doc?'<span>Marcador de referência dentro de uma das áreas do arquivo.</span>':''}
 <span>${mapEsc(note)}</span><span><b>Fonte:</b> ${mapEsc(source||'Cadastro do projeto')}</span><div class="projectPopupActions"><button type="button" data-project-detail="${mapEsc(p.id)}">Ver detalhes no painel</button>${p.url?`<a href="${mapEsc(p.url)}" target="_blank" rel="noreferrer">Abrir registro oficial na ${mapEsc(p.registry)} ↗</a>`:''}</div></div>`;
}
function bindBoundaryFeature(feature,layer){const id=featureId(feature);layer.bindTooltip(projectLabel(id),{sticky:true,direction:'top'});layer.bindPopup(popupHtml(id,feature),{maxWidth:320})}
function makeMarker(feature){
 const id=featureId(feature),coordinates=feature?.geometry?.coordinates,kind=featureClass(feature),confirmed=kind==='confirmed',documentPoint=kind==='document';if(!id||!Array.isArray(coordinates))return null;
 const marker=L.circleMarker([coordinates[1],coordinates[0]],{radius:documentPoint?5:7,color:documentPoint?'#205b3d':confirmed?'#7d2608':'#174d73',weight:2,fillColor:documentPoint?'#57a773':confirmed?'#ff7a22':'#3e93c7',fillOpacity:.96});
 marker.bindTooltip(mapEsc((feature.properties.pointLabel||projectLabel(id))+' · '+feature.properties.pointCity+' / '+feature.properties.pointUF),{sticky:true,direction:'top'}).bindPopup(popupHtml(id,feature),{maxWidth:360});marker.on('click',()=>selectMapProject(id,true));return marker;
}
function rebuildOverview(rows=PROJECTS){
 if(!ARR_MAP||!OVERVIEW_DATA)return;const key=rows.map(p=>String(p.id)).join('|');if(key===OVERVIEW_KEY)return;OVERVIEW_KEY=key;ARR_MAP.closePopup();refreshProjectList(rows);
 const visible=new Set(rows.map(p=>String(p.id)));
 CONFIRMED_MARKERS.clearLayers();OTHER_MARKERS.clearLayers();DOCUMENT_MARKERS.clearLayers();const shown=OVERVIEW_DATA.features.filter(f=>visible.has(featureId(f)));shown.forEach(f=>{const marker=makeMarker(f);if(marker){const kind=featureClass(f);(kind==='confirmed'?CONFIRMED_MARKERS:kind==='document'?DOCUMENT_MARKERS:OTHER_MARKERS).addLayer(marker)}});
 if(ACTIVE_PROJECT_ID&&!visible.has(ACTIVE_PROJECT_ID))clearMapSelection(false);
 if(!ACTIVE_PROJECT_ID)setMapStatus(geometryProjects({features:shown}).size+' registros com localização. Selecione um marcador para consultar a fonte.');
}
async function selectMapProject(id,loadExact=true,keepView=false){
 if(!id||!ARR_MAP||!OVERVIEW_DATA)return;
 if(!ACTIVE_PROJECT_ID)PREVIOUS_MAP_VIEW={center:ARR_MAP.getCenter(),zoom:ARR_MAP.getZoom()};
 if(ACTIVE_PROJECT_ID!==String(id)){$('account').checked=false;const p=projectById(id);if($('detail').open&&p)detail(p)}
 $('accountControl').hidden=!spatialInfo[id]?.account;
 $('accountControl').style.display=spatialInfo[id]?.account?'flex':'none';
 const seq=++selectionSequence;ACTIVE_PROJECT_ID=String(id);const select=document.getElementById('mapProjectSearch');if(select)select.value=ACTIVE_PROJECT_ID;syncSelectionControls();
 if(SELECTED_LAYER){ARR_MAP.removeLayer(SELECTED_LAYER);SELECTED_LAYER=null}
 const point=OVERVIEW_DATA.features.find(f=>featureId(f)===ACTIVE_PROJECT_ID);
 if(!point)return;
 if(!point.properties.assetFiles?.length){
  const matches=OVERVIEW_DATA.features.filter(f=>featureId(f)===String(id));
  if(!keepView){
   if(!$('layerDocumentPoints').checked)$('layerDocumentPoints').click();
   ARR_MAP.fitBounds(matches.map(f=>f.geometry.coordinates.slice().reverse()),{maxZoom:12,padding:[24,24]});
   if(matches.length===1)L.popup().setLatLng(point.geometry.coordinates.slice().reverse()).setContent(popupHtml(id,point)).openOn(ARR_MAP);
  }
  setMapStatus(projectLabel(id)+' · '+matches.length+' ponto(s) de referência','active');return;
 }
 if(!loadExact)return;
 try{
  const selected=await loadBoundary(ACTIVE_PROJECT_ID);if(seq!==selectionSequence)return;
  const pointClass=featureClass(point),confirmed=pointClass==='confirmed';SELECTED_LAYER=L.geoJSON(selected,{pane:'selectedProjectPane',renderer:L.canvas({padding:.8,pane:'selectedProjectPane'}),style:{color:confirmed?'#8f2f0b':'#174d73',weight:1.4,opacity:.42,fillColor:confirmed?'#ff9a55':'#65b5df',fillOpacity:.07},onEachFeature:bindBoundaryFeature});
  const toggle=document.getElementById(confirmed?'layerConfirmed':'layerOther');if(toggle&&!toggle.checked)toggle.click();SELECTED_LAYER.addTo(ARR_MAP);if(!keepView&&SELECTED_LAYER.getBounds().isValid())ARR_MAP.fitBounds(SELECTED_LAYER.getBounds(),{maxZoom:17,padding:[20,20],maxZoomSnap:0.5});
  setMapStatus(`${$('account').checked?'Área de contabilização':spatialInfo[id]?.kind||'Geometria'}: ${projectLabel(ACTIVE_PROJECT_ID)}`,'active');
 }catch(_error){if(seq!==selectionSequence)return;setMapStatus(`Não foi possível carregar a geometria do projeto ${id}.`,'error')}
}
function syncSelectionControls(){const active=!!ACTIVE_PROJECT_ID;$('mapOpenDetail').disabled=!active;$('mapClearSelection').disabled=!active;$('mapClearSelection').textContent=active&&PREVIOUS_MAP_VIEW?'Voltar à visão anterior':'Limpar seleção'}
function fitBrazil(){if(!ARR_MAP)return;ARR_MAP.fitBounds([[-34.2,-74.2],[5.5,-34.2]],{padding:[15,15],animate:false});INITIAL_MAP_FIT=true}
function clearMapSelection(fit=false,restore=false){
 if(!ARR_MAP)return;
 const previous=PREVIOUS_MAP_VIEW;PREVIOUS_MAP_VIEW=null;
 ++selectionSequence;ARR_MAP.closePopup();$('accountControl').hidden=true;$('accountControl').style.display='none';$('account').checked=false;ACTIVE_PROJECT_ID='';const select=document.getElementById('mapProjectSearch');if(select)select.value='';
 if(SELECTED_LAYER){ARR_MAP.removeLayer(SELECTED_LAYER);SELECTED_LAYER=null}
 if(fit)fitBrazil();else if(restore&&previous)ARR_MAP.setView(previous.center,previous.zoom,{animate:false});
 syncSelectionControls();setMapStatus($('coverage').textContent);
}
let selectionSequence=0;
function refreshProjectList(rows){
 const select=document.getElementById('mapProjectSearch'),ids=geometryProjects(OVERVIEW_DATA);
 select.innerHTML='<option value="">Selecione por nome ou ID…</option>'+rows.filter(p=>ids.has(String(p.id))).sort((a,b)=>String(a.name).localeCompare(String(b.name),'pt-BR')).map(p=>{const f=OVERVIEW_DATA.features.find(x=>featureId(x)===String(p.id)),kind=p.geo;return `<option value="${mapEsc(p.id)}">[${kind}] ${mapEsc(p.id)} — ${mapEsc(p.name)}</option>`}).join('');
 select.value=ACTIVE_PROJECT_ID;
}
function mapbiomasStatus(text){const el=document.getElementById('mapbiomasStatus');if(el)el.textContent=text}
function stopMapbiomasAnimation(){if(MAPBIOMAS_TIMER){clearInterval(MAPBIOMAS_TIMER);MAPBIOMAS_TIMER=null}const button=document.getElementById('mapbiomasPlay');if(button)button.textContent='▶ Animar série'}
async function refreshMapbiomasLayer(){
 const visible=document.getElementById('mapbiomasVisible'),productSelect=document.getElementById('mapbiomasProduct'),yearInput=document.getElementById('mapbiomasYear');
 if(!ARR_MAP||!visible||!productSelect||!yearInput)return;
 if(!visible.checked){++MAPBIOMAS_SEQUENCE;if(MAPBIOMAS_LAYER){ARR_MAP.removeLayer(MAPBIOMAS_LAYER);MAPBIOMAS_LAYER=null}MAPBIOMAS_REQUEST_KEY='';mapbiomasStatus('Camada MapBiomas ocultada');return}
 const product=MAPBIOMAS_PRODUCTS[productSelect.value]||MAPBIOMAS_PRODUCTS.coverage,year=Number(yearInput.value),key=productSelect.value+':'+year;
 if(MAPBIOMAS_LAYER&&MAPBIOMAS_REQUEST_KEY===key){if(!ARR_MAP.hasLayer(MAPBIOMAS_LAYER))MAPBIOMAS_LAYER.addTo(ARR_MAP);return}
 const request=++MAPBIOMAS_SEQUENCE;mapbiomasStatus('Carregando '+product.label+' · '+year+'…');
 const params=new URLSearchParams({subthemeKey:product.subthemeKey,legendKey:product.legendKey,year:String(year)});
 product.pixelValues.forEach(value=>params.append('pixelValue',String(value)));
 try{
  const response=await fetch('https://plataforma.mapbiomas.org/api/v1/brazil/maps/map?'+params.toString(),{headers:{'Accept':'application/json','tenant-id':'mapbiomas'},mode:'cors',cache:'no-store'});
  if(!response.ok)throw new Error('MapBiomas indisponível ('+response.status+')');
  const result=await response.json();if(request!==MAPBIOMAS_SEQUENCE)return;
  if(!result.url)throw new Error('O serviço não retornou os tiles do mapa');
  if(MAPBIOMAS_LAYER)ARR_MAP.removeLayer(MAPBIOMAS_LAYER);
  MAPBIOMAS_LAYER=L.tileLayer(result.url,{pane:'mapbiomasPane',opacity:product.opacity,maxZoom:19,updateWhenIdle:true,keepBuffer:2,attribution:'MapBiomas Brasil, Coleção 11'});
  MAPBIOMAS_LAYER.addTo(ARR_MAP);MAPBIOMAS_REQUEST_KEY=key;
  mapbiomasStatus('MapBiomas Brasil · Coleção 11 · '+product.label+' · '+year+(ACTIVE_PROJECT_ID?' · limite do projeto sobreposto':''));
 }catch(error){if(request!==MAPBIOMAS_SEQUENCE)return;mapbiomasStatus('Não foi possível carregar a camada MapBiomas. Tente novamente.');console.error(error)}
}
function setupMapbiomasControls(){
 const product=document.getElementById('mapbiomasProduct'),year=document.getElementById('mapbiomasYear'),yearValue=document.getElementById('mapbiomasYearValue'),visible=document.getElementById('mapbiomasVisible'),play=document.getElementById('mapbiomasPlay');
 if(!product||!year||!yearValue||!visible||!play)return;
 const syncYear=()=>{const spec=MAPBIOMAS_PRODUCTS[product.value]||MAPBIOMAS_PRODUCTS.coverage;year.min=String(spec.min);year.max=String(spec.max);if(Number(year.value)<spec.min)year.value=String(spec.min);if(Number(year.value)>spec.max)year.value=String(spec.max);yearValue.value=year.value;yearValue.textContent=year.value;const note=document.getElementById('mapbiomasNote');if(note)note.textContent=product.value==='secondary'?'Regeneração anual (1987–2023): destaca áreas classificadas como vegetação secundária. Compare os anos e aproxime o zoom para observar os pixels.':'Uso e cobertura: mostra as classes do ano escolhido. A camada fica semitransparente para manter os projetos e o mapa de referência visíveis.'};
 product.addEventListener('change',()=>{syncYear();visible.checked=true;refreshMapbiomasLayer()});
 year.addEventListener('input',()=>{yearValue.value=year.value;yearValue.textContent=year.value});
 year.addEventListener('change',refreshMapbiomasLayer);
 visible.addEventListener('change',()=>{if(!visible.checked)stopMapbiomasAnimation();refreshMapbiomasLayer()});
 play.addEventListener('click',()=>{
  if(MAPBIOMAS_TIMER){stopMapbiomasAnimation();return}
  visible.checked=true;refreshMapbiomasLayer();play.textContent='Ⅱ Pausar';
  MAPBIOMAS_TIMER=setInterval(()=>{
   const next=Number(year.value)>=Number(year.max)?Number(year.min):Number(year.value)+1;
   year.value=String(next);yearValue.value=year.value;yearValue.textContent=year.value;refreshMapbiomasLayer();
  },2400);
 });
 syncYear();refreshMapbiomasLayer();
}
function setupMapControls(){
 const select=$('mapProjectSearch');
 $('account').onchange=()=>selectMapProject(ACTIVE_PROJECT_ID,true);
 select.onchange=()=>select.value?selectMapProject(select.value,true):clearMapSelection(false,true);$('mapClearSelection').onclick=()=>clearMapSelection(false,true);$('mapFitBrazil').onclick=()=>clearMapSelection(true);$('mapOpenDetail').onclick=()=>{const p=projectById(ACTIVE_PROJECT_ID);if(p)detail(p)};
 document.getElementById('layerConfirmed').onchange=e=>{e.target.checked?CONFIRMED_MARKERS.addTo(ARR_MAP):ARR_MAP.removeLayer(CONFIRMED_MARKERS);const point=OVERVIEW_DATA.features.find(f=>featureId(f)===ACTIVE_PROJECT_ID);if(SELECTED_LAYER&&featureClass(point)==='confirmed')(e.target.checked?SELECTED_LAYER.addTo(ARR_MAP):ARR_MAP.removeLayer(SELECTED_LAYER))};
 document.getElementById('layerOther').onchange=e=>{e.target.checked?OTHER_MARKERS.addTo(ARR_MAP):ARR_MAP.removeLayer(OTHER_MARKERS);const point=OVERVIEW_DATA.features.find(f=>featureId(f)===ACTIVE_PROJECT_ID);if(SELECTED_LAYER&&featureClass(point)==='other')(e.target.checked?SELECTED_LAYER.addTo(ARR_MAP):ARR_MAP.removeLayer(SELECTED_LAYER))};
 document.getElementById('layerDocumentPoints').onchange=e=>e.target.checked?DOCUMENT_MARKERS.addTo(ARR_MAP):ARR_MAP.removeLayer(DOCUMENT_MARKERS);
 const basemap=document.getElementById('mapBasemap');basemap.onchange=()=>{if(BASE_LAYER)ARR_MAP.removeLayer(BASE_LAYER);BASE_LAYER=MAP_BASELAYERS[basemap.value]||MAP_BASELAYERS.street;BASE_LAYER.addTo(ARR_MAP)};
 document.getElementById('layerBiomes').onchange=e=>e.target.checked?BIOMES_LAYER.addTo(ARR_MAP):ARR_MAP.removeLayer(BIOMES_LAYER);
 document.getElementById('brazilMap').addEventListener('click',event=>{const btn=event.target.closest('[data-project-detail]');if(btn){const p=projectById(btn.dataset.projectDetail);if(p)detail(p)}});
 setupMapbiomasControls();
 const mapTools=document.querySelector('.mapTools');document.getElementById('closeMapTools')?.addEventListener('click',()=>{if(mapTools)mapTools.open=false});document.getElementById('brazilMap').addEventListener('click',()=>{if(mapTools?.open)mapTools.open=false});
 syncSelectionControls();if(window.setupObservatorioLayerControl)window.setupObservatorioLayerControl();
}
function refreshVisibleMap(){if(!ARR_MAP||$('mapa').hidden)return;requestAnimationFrame(()=>{if($('mapa').hidden)return;ARR_MAP.invalidateSize({animate:false,pan:true});if(!INITIAL_MAP_FIT)fitBrazil()})}
async function initMap(){
 if(typeof L==='undefined'){setMapStatus('Não foi possível carregar o componente do mapa.','error');return}
 ARR_MAP=L.map('brazilMap',{zoomControl:false,preferCanvas:true,minZoom:3,maxZoom:19,worldCopyJump:false});L.control.zoom({position:'bottomright'}).addTo(ARR_MAP);const zoomIn=document.querySelector('.leaflet-control-zoom-in'),zoomOut=document.querySelector('.leaflet-control-zoom-out');if(zoomIn){zoomIn.title='Aumentar zoom';zoomIn.setAttribute('aria-label','Aumentar zoom')}if(zoomOut){zoomOut.title='Diminuir zoom';zoomOut.setAttribute('aria-label','Diminuir zoom')}ARR_MAP.createPane('biomesPane');ARR_MAP.getPane('biomesPane').style.zIndex=350;ARR_MAP.createPane('mapbiomasPane');ARR_MAP.getPane('mapbiomasPane').style.zIndex=365;ARR_MAP.createPane('selectedProjectPane');ARR_MAP.getPane('selectedProjectPane').style.zIndex=390;
 MAP_BASELAYERS={
  street:L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,updateWhenIdle:true,keepBuffer:2,attribution:'© OpenStreetMap contributors'}),
  relief:L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,maxNativeZoom:13,updateWhenIdle:true,keepBuffer:2,attribution:'Relevo: Esri, USGS'}),
  imagery:L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,updateWhenIdle:true,keepBuffer:2,attribution:'Imagem: Esri, Vantor, Earthstar Geographics, GIS User Community'})
 };
 BASE_LAYER=MAP_BASELAYERS.street.addTo(ARR_MAP);
 BIOMES_LAYER=L.gridLayer({tileSize:256,opacity:.36,pane:'biomesPane',updateWhenIdle:true,keepBuffer:1,attribution:'Biomas: IBGE · serviço cartográfico SGB'});BIOMES_LAYER.createTile=function(coords,done){const tile=L.DomUtil.create('img','leaflet-tile');tile.alt='';tile.setAttribute('role','presentation');tile.onload=()=>done(null,tile);tile.onerror=error=>done(error,tile);const bounds=this._tileCoordsToBounds(coords),params=new URLSearchParams({bbox:[bounds.getWest(),bounds.getSouth(),bounds.getEast(),bounds.getNorth()].join(','),bboxSR:'4326',imageSR:'4326',size:'256,256',format:'png32',transparent:'true',layers:'show:0',f:'image'});tile.src='https://geoportal.sgb.gov.br/server/rest/services/pronasolos/biomas/MapServer/export?'+params.toString();return tile;};
 CONFIRMED_MARKERS=L.layerGroup().addTo(ARR_MAP);OTHER_MARKERS=L.layerGroup().addTo(ARR_MAP);DOCUMENT_MARKERS=L.layerGroup().addTo(ARR_MAP);ARR_MAP.setView([-14.2,-51.9],4,{animate:false});if(!$('mapa').hidden)fitBrazil();
 try{OVERVIEW_DATA=await fetchJson('project-spatial-points.geo.json?v=27');setupMapControls();rebuildOverview(filtered)}catch(_error){setMapStatus('Não foi possível carregar os pontos dos projetos.','error')}
 window.addEventListener('resize',refreshVisibleMap);
}
window.updateMap=rows=>rebuildOverview(rows);window.refreshArrMap=refreshVisibleMap;window.addEventListener('DOMContentLoaded',initMap);

