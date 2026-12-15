(()=>{
 const API='https://plataforma.recuperacao.mapbiomas.org/api/v1/recoveries';
 const MONITOR='https://plataforma.recuperacao.mapbiomas.org/';
 let layer=null, timer=null, lastKey='', requestId=0;
 const status=()=>document.getElementById('observatoryStatus');
 const setStatus=text=>{if(status())status().textContent=text;const top=document.getElementById('observatoryStatusTop');if(top)top.textContent='Observatório: '+text;};
 const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function featuresFrom(payload){
  if(payload?.type==='FeatureCollection'&&Array.isArray(payload.features))return payload.features;
  const rows=Array.isArray(payload)?payload:(payload?.features||payload?.data?.features||payload?.data?.items||payload?.items||payload?.data||[]);
  if(!Array.isArray(rows))return [];
  return rows.map(row=>{
   if(row?.type==='Feature'&&row.geometry)return row;
   let geometry=row?.geometry||row?.geom||row?.geojson||row?.geometry_geojson;
   if(typeof geometry==='string'){try{geometry=JSON.parse(geometry)}catch(_){geometry=null}}
   if(geometry?.type==='Feature'){return {...geometry,properties:{...(geometry.properties||{}),...(row.properties||row)}}}
   if(geometry?.type&&geometry.coordinates)return {type:'Feature',geometry,properties:row.properties||row.attributes||row};
   return null;
  }).filter(Boolean);
 }
 function popup(feature){
  const p=feature.properties||{}, id=p.id||p.code||p.codigo||p.recovery_id||'';
  const name=p.name||p.nome||p.description||p.descricao||'Área de restauração reportada';
  const city=p.city||p.municipality||p.municipio||p.city_name||'';
  const state=p.state||p.uf||p.state_name||'';
  const hectares=p.area_ha||p.area||p.area_ha_calculated||'';
  const details=[city&&state?city+' / '+state:(city||state),hectares?('Área indicada: '+hectares+' ha'):null].filter(Boolean);
  return '<div class="projectPopup"><small>OBSERVATÓRIO DA RESTAURAÇÃO · REGISTRO PÚBLICO NO MONITOR</small><strong>'+escapeHtml(name)+'</strong>'+(id?'<span><b>ID:</b> '+escapeHtml(id)+'</span>':'')+details.map(x=>'<span>'+escapeHtml(x)+'</span>').join('')+'<span>Esta área é uma referência de restauração reportada; a coincidência espacial, por si só, não confirma vínculo com um projeto ARR ou com mercado de carbono.</span><div class="projectPopupActions"><a href="'+MONITOR+'" target="_blank" rel="noreferrer">Abrir Monitor da Recuperação ↗</a><a href="https://observatoriodarestauracao.org.br/app" target="_blank" rel="noreferrer">Abrir Observatório da Restauração ↗</a></div></div>';
 }
 async function refresh(){
  const checkbox=document.getElementById('layerObservatory');
  if(!checkbox||typeof ARR_MAP==='undefined'||!ARR_MAP)return;
  if(!checkbox.checked){if(layer){ARR_MAP.removeLayer(layer);layer=null}lastKey='';setStatus('camada desligada · consulte áreas públicas do Observatório pelo controle “Camadas”.');return}
  const b=ARR_MAP.getBounds(),key=[b.getWest(),b.getSouth(),b.getEast(),b.getNorth()].map(n=>n.toFixed(3)).join(',');
  if(key===lastKey&&layer){if(!ARR_MAP.hasLayer(layer))layer.addTo(ARR_MAP);return}
  const id=++requestId;setStatus('consultando áreas públicas do Observatório neste recorte…');
  const query=new URLSearchParams({source:'OR',bbox:key,limit:'500',page:'1'});
  try{
   const response=await fetch(API+'?'+query.toString(),{headers:{Accept:'application/json'},mode:'cors',cache:'no-store'});
   if(!response.ok)throw new Error('HTTP '+response.status);
   const data=featuresFrom(await response.json());if(id!==requestId)return;
   if(layer)ARR_MAP.removeLayer(layer);
   layer=L.geoJSON({type:'FeatureCollection',features:data},{pane:'selectedProjectPane',style:{color:'#176b48',weight:2,fillColor:'#61c58b',fillOpacity:.28},onEachFeature:(feature,shape)=>shape.bindPopup(popup(feature),{maxWidth:360})});
   layer.addTo(ARR_MAP);lastKey=key;
   setStatus(data.length+' área(s) pública(s) no recorte · Monitor atualizado em 29/09/2025. A sobreposição visual não confirma correspondência de projeto.');
  }catch(error){
   if(id!==requestId)return;
   setStatus('dados do Observatório indisponíveis agora; consulte o Monitor ou tente mais tarde.');
   console.warn('Camada do Observatório indisponível',error);
  }
 }
 window.setupObservatorioLayerControl=function(){
  const checkbox=document.getElementById('layerObservatory');if(!checkbox||checkbox.dataset.ready)return;checkbox.dataset.ready='1';
  checkbox.addEventListener('change',refresh);
  ARR_MAP.on('moveend',()=>{if(checkbox.checked){clearTimeout(timer);timer=setTimeout(refresh,250)}});
 };
})();
