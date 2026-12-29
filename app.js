const $=x=>document.getElementById(x),fmt=n=>new Intl.NumberFormat('pt-BR').format(n),compact=n=>new Intl.NumberFormat('pt-BR',{notation:'compact',maximumFractionDigits:1}).format(n);
let page=1,filtered=[],drill=null,drillSerial=0,detailTrigger=null;const drillHistory=new Map();const fields=['registry','status','validationStatus','verificationStatus','category','method','state','geo','ods','evidence'];
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const STATUS_PT={
 'Pipeline listing (under development) approved':'Listagem em desenvolvimento aprovada',
 'Inactive':'Inativo',
 'Withdrawn':'Retirado do registro',
 'Under validation (Public comment period closed)':'Em validação (consulta pública encerrada)',
 'Registered':'Registrado',
 'Pipeline listing requested (under development)':'Listagem em desenvolvimento solicitada',
 'On Hold - see notification letter':'Suspenso (consulte a carta de notificação)',
 'Rejected by Administrator':'Rejeitado pela administração',
 'Registration requested':'Registro solicitado',
 'Verification approval requested':'Aprovação da verificação solicitada',
 'Gold Standard Certified Design':'Design certificado pelo Gold Standard',
 'Certificates issued':'Créditos emitidos',
 'Under validation':'Em validação','Listed':'Listado no registro','LISTED':'Listado no registro','VALIDATED':'Validação concluída','UNDER_VALIDATION':'Em validação','GOLD_STANDARD_CERTIFIED_DESIGN':'Design certificado pelo Gold Standard','Canceled':'Cancelado','Completed':'Concluído','Pipeline':'Em desenvolvimento','Unknown':'Não informado'
};
const CATEGORY_PT={'ARR,REDD':'ARR + REDD','ARR,IFM':'ARR + IFM','ALM,ARR':'ALM + ARR','A/R':'A/R (florestamento/reflorestamento)','Reforestation':'Reflorestamento','Ecological Restoration':'Restauração ecológica'};
const STATE_PT={'Atlantic Forest and Cerrado':'Mata Atlântica e Cerrado','Bahia State':'Bahia','Goias':'Goiás','MATO GROSSO DO SUL':'Mato Grosso do Sul','Minas Gerais, São Paulo and Pará States':'Minas Gerais, São Paulo e Pará','Multiple States within Amazon Forest Biome':'Múltiplos estados do bioma Amazônia','Multiple States within Atlantic Forest Biome':'Múltiplos estados do bioma Mata Atlântica','Para':'Pará','Paraná and Santa Catarina':'Paraná e Santa Catarina','Paraná, Santa Catarina':'Paraná e Santa Catarina','Pará, Mato Grosso, Rondônia and Bahia':'Pará, Mato Grosso, Rondônia e Bahia','Rio de Janeiro and São Paulo':'Rio de Janeiro e São Paulo','Rio de Janiero':'Rio de Janeiro','State of Mato Grosso':'Mato Grosso','State of Rondônia':'Rondônia','São Paulo State':'São Paulo','São Paulo and Minas Gerais':'São Paulo e Minas Gerais','São Paulo, Rio de Janeiro and Minas Gerais':'São Paulo, Rio de Janeiro e Minas Gerais','Mato Grosso and Mato Grosso do Sul':'Mato Grosso e Mato Grosso do Sul','Bahia / Espírito Santo':'Bahia / Espírito Santo'};
function display(key,value){
 if(value==null||value==='')return value??'';
 const raw=String(value);
 if(key==='status')return STATUS_PT[raw]||raw;
 if(key==='category')return CATEGORY_PT[raw]||raw;
 if(key==='state')return STATE_PT[raw]||raw;
 if(key==='method'){
  if(raw==='Reforestation')return'Reflorestamento';
  if(raw==='Reforestation v1.2')return'Reflorestamento v1.2';
  return raw.replace('Methodology Under Development','Metodologia em desenvolvimento').replace(/\(Version NA\)/g,'(versão não informada)').replace(/\(Version (\d+(?:\.\d+)*)\)/g,'(versão $1)');
 }
 return raw;
}
window.arrDisplay=display;
function options(id,key){const values=key==='ods'?Object.keys(goalNames):[...new Set(PROJECTS.map(x=>x[key]??''))].sort((a,b)=>String(a).localeCompare(String(b),'pt-BR'));$(id).querySelector('.multiOptions').innerHTML=values.map(v=>{const label=key==='ods'?v+' · '+goalNames[v]:(v===''?'Não informado':display(key,v));return'<label><input type="checkbox" data-filter-field="'+esc(key)+'" value="'+esc(v)+'"><span>'+esc(label)+'</span></label>'}).join('')}
function selectedValues(key){return [...document.querySelectorAll('[data-filter-field="'+key+'"]:checked')].map(input=>input.value)}
function matchesSelected(x,key,values){if(!values.length)return true;if(key==='ods')return values.some(value=>(x.ods||[]).map(String).includes(value));const value=x[key]??'';return values.includes(String(value))}
function count(key,n=10){const o={};filtered.forEach(x=>{const k=x[key]||'Não informado';o[k]=(o[k]||0)+1});return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n)}
function groupName(status){const s=(status||'').toLowerCase();if(s==='registered'||s==='validated'||s.includes('certified project')||s.includes('certificates issued')||s.includes('gold_standard_certified_design'))return'Registrado, certificado ou emitido';if(s==='completed')return'Concluído';if(s.includes('withdraw')||s.includes('reject')||s.includes('inactive')||s.includes('on hold')||s.includes('denied')||s.includes('cancel'))return'Interrompido ou não aprovado';if(s.includes('validation')||s.includes('approval requested')||s.includes('registration requested')||s.includes('certified design'))return'Em validação ou aprovação';if(s.includes('pipeline')||s==='listed')return'Em desenvolvimento';return'Outras situações'}
function grouped(){const o={};filtered.forEach(x=>{const g=groupName(x.status);o[g]=(o[g]||0)+1});return Object.entries(o).sort((a,b)=>b[1]-a[1])}
function applyDrill(label,test){const origin=drill?.origin||window.arrNavigationLocation?.()||{page:'painel',scroll:0};drill={label,test,origin,key:String(++drillSerial)};drillHistory.set(drill.key,drill);page=1;render();window.setDashboardSection?.('projetos',true)}
window.getArrDrillKey=()=>drill?.key||null;
window.restoreArrDrill=key=>{const next=drillHistory.get(key)||null;if(next!==drill){drill=next;page=1;render()}};
function clearDrill(returnToChart=false){const origin=drill?.origin;drill=null;page=1;render();if(returnToChart&&origin)window.arrReturnToChart?.(origin);else window.syncArrNavigation?.()}
function bars(id,data,color='#1f7a59',makeTest=null,formatLabel=value=>value){const max=Math.max(...data.map(x=>x[1]),1);$(id).innerHTML=data.map((x,n)=>{const shown=formatLabel(x[0]);return'<button class="bar chartButton" data-n="'+n+'" title="Ver projetos deste grupo"><div class="barMeta"><span title="'+esc(shown)+'">'+esc(shown)+'</span><b>'+fmt(x[1])+'</b></div><div class="track"><i style="width:'+(x[1]/max*100)+'%;background:'+color+'"></i></div></button>'}).join('')||'<p class="empty">Nenhum dado no recorte.</p>';if(makeTest)$(id).querySelectorAll('.chartButton').forEach(b=>b.onclick=()=>{const raw=data[+b.dataset.n][0];applyDrill(formatLabel(raw),makeTest(raw))})}
function timeline(rows){
 const yearOf=x=>{const match=String(x.startDate||'').match(/^(\d{4})(?:-|$)/);return match?Number(match[1]):null};
 const years=PROJECTS.map(yearOf).filter(y=>y!==null&&y>=1900&&y<=2200);
 if(!years.length){$('projectTimeline').innerHTML='<p class="empty">Não há datas de início disponíveis no recorte.</p>';return}
 const first=Math.min(...years),last=Math.max(...years),counts={};
 rows.forEach(x=>{const y=yearOf(x);if(y!==null&&y>=first&&y<=last)counts[y]=(counts[y]||0)+1});
 const max=Math.max(...Object.values(counts),1);
 $('projectTimeline').innerHTML='<div class="timelineChart" role="list" aria-label="Projetos por ano de início">'+Array.from({length:last-first+1},(_,i)=>first+i).map(year=>{const n=counts[year]||0,h=n?Math.max(6,Math.round(n/max*100)):0;return'<button class="timelineItem" type="button" role="listitem" data-year="'+year+'" title="'+(n?'Ver '+n+' projeto(s) iniciado(s) em '+year:'Nenhum projeto iniciado em '+year)+'" '+(!n?'disabled':'')+'><span class="timelineValue">'+(n?fmt(n):'')+'</span><span class="timelineBar" style="height:'+h+'px"></span><span class="timelineYear">'+year+'</span></button>'}).join('')+'</div>';
 $('projectTimeline').querySelectorAll('.timelineItem:not(:disabled)').forEach(button=>button.onclick=()=>{const year=button.dataset.year;applyDrill('Ano de início: '+year,x=>String(x.startDate||'').startsWith(year))});
 const dated=rows.filter(x=>x.startDate).length;$('timelineCount').textContent=fmt(dated)+' de '+fmt(rows.length)+' projetos no recorte com data de início ou período de crédito informado';
}
function quality(id,items){$(id).innerHTML='<div class="qualityGrid">'+items.map(x=>'<article><strong>'+fmt(x[1])+'</strong><span>'+esc(x[0])+'</span><small>'+Math.round(x[1]/Math.max(filtered.length,1)*100)+'% do recorte</small></article>').join('')+'</div>'}
function render(){
 const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const q=normalize($('q').value).trim();const selections=Object.fromEntries(fields.map(k=>[k,selectedValues(k)]));
 filtered=PROJECTS.filter(x=>fields.every(k=>matchesSelected(x,k,selections[k]))&&(!q||[x.id,x.name,x.developer,x.state,x.idesamState,x.municipality,x.mapPlaces].some(v=>normalize(v).includes(q)))&&(!drill||drill.test(x)));
 const pages=Math.max(1,Math.ceil(filtered.length/15));page=Math.min(page,pages);
 coverage(filtered);$('total').textContent=fmt(filtered.length);
 const emitted=filtered.reduce((a,x)=>a+(Number(x.creditsIssued)||0),0),issuedProjects=filtered.filter(x=>Number(x.creditsIssued)>0).length,annualRows=filtered.filter(x=>x.expectedAnnualTco2e!=null&&Number.isFinite(Number(x.expectedAnnualTco2e))).length,annual=filtered.reduce((a,x)=>a+(Number(x.expectedAnnualTco2e)||0),0);$('issuedCredits').textContent=compact(emitted);$('issuedCoverage').textContent=fmt(issuedProjects)+' projetos com emissão registrada';$('credits').textContent=compact(annual)+' tCO₂e/ano';$('annualCoverage').textContent=fmt(annualRows)+' de '+fmt(filtered.length)+' projetos com estimativa explícita';
 const activeCount=fields.filter(id=>selectedValues(id).length>0).length+(q?1:0);$('filterSummary').textContent=activeCount?`${activeCount} ${activeCount===1?'filtro ativo':'filtros ativos'} · ${fmt(filtered.length)} projetos`:`${fmt(filtered.length)} projetos · sem filtros aplicados`;document.querySelectorAll('.multiFilter').forEach(d=>{const n=selectedValues(d.dataset.field).length;d.querySelector('summary small').textContent=n?`${n} selecionado${n===1?'':'s'}`:'Todos'});
 bars('registries',count('registry'),'#1f7a59',v=>x=>x.registry===v);bars('groupedStatuses',grouped(),'#d29a45',v=>x=>groupName(x.status)===v);bars('statuses',count('status',20),'#d29a45',v=>x=>(x.status||'Não informado')===v,v=>display('status',v));
 bars('categories',count('category',10),'#397f68',v=>x=>(x.category||'Não informado')===v,v=>display('category',v));bars('methods',count('method',10),'#8d6d38',v=>x=>(x.method||'Não informado')===v,v=>display('method',v));bars('developers',count('developer',10),'#55766b',v=>x=>(x.developer||'Não informado')===v);
 bars('states',count('state',12),'#1f7a59',v=>x=>(x.state||'Não informado')===v,v=>display('state',v));
 timeline(filtered);const socialCount=filtered.filter(x=>SOCIAL_DATA[x.id]).length;$('socialCoverage').textContent=fmt(socialCount)+(socialCount===1?' projeto documentado':' projetos documentados');$('socialOverview').innerHTML=socialOverview();const stateOk=filtered.filter(x=>(x.state||x.idesamState)&&(x.state||x.idesamState)!=='Não informado').length,methodOk=filtered.filter(x=>x.method).length,creditOk=filtered.filter(x=>Number(x.credits)>0).length,developerOk=filtered.filter(x=>x.developer).length,sourceOk=filtered.filter(x=>x.locationSource).length,municipalityOk=filtered.filter(x=>x.municipality).length,verifiedLocation=filtered.filter(x=>x.locationSource==='Idesam'&&x.locationVerification!=='Sem verificação').length;
 const validationDone=filtered.filter(x=>(x.validationStatus||'').startsWith('Validação concluída')||(x.validationStatus||'').startsWith('Validação concluída anteriormente')||(x.validationStatus||'').startsWith('Validação registrada anteriormente')).length,verified=filtered.filter(x=>Number(x.creditsIssued)>0||Number(x.verificationReportCount)>0).length,annualReported=filtered.filter(x=>x.expectedAnnualTco2e!=null&&Number.isFinite(Number(x.expectedAnnualTco2e))).length;quality('quality',[['Validação concluída ou registrada',validationDone],['Com verificação ou emissão evidenciada',verified],['Com créditos emitidos',issuedProjects],['Com estimativa anual explícita',annualReported]]);
 quality('locationQuality',[['Com estado informado',stateOk],['Com município identificado',municipalityOk],['Com fonte territorial complementar',sourceOk],['Com referência territorial verificada',verifiedLocation]]);
 $('results').textContent=fmt(filtered.length)+(filtered.length===1?' resultado':' resultados');$('filterContext').textContent=fmt(filtered.length)+(filtered.length===1?' projeto':' projetos')+(activeCount?' · '+activeCount+' filtro(s) ativo(s)':'')+(drill?' · recorte do gráfico':'');$('clearContext').hidden=!activeCount&&!drill;$('drillChip').hidden=!drill;$('drillChip').innerHTML=drill?'<span>Recorte: <strong>'+esc(drill.label)+'</strong></span><button type="button" id="removeDrill">Remover recorte ×</button><button type="button" id="returnDrill">Voltar ao gráfico</button>':'';if(drill){$('removeDrill').onclick=()=>clearDrill();$('returnDrill').onclick=()=>clearDrill(true)};
 $('body').innerHTML=filtered.slice((page-1)*15,page*15).map((x,n)=>'<tr data-i="'+((page-1)*15+n)+'"><td class="id">'+esc(x.id)+'<small>'+esc(x.registry)+'</small></td><td><button type="button" class="projectRowLink">'+esc(x.name||'Nome não informado')+'</button><small>'+esc(x.developer||'Desenvolvedor não informado')+'</small></td><td>'+esc(display('state',x.state||x.idesamState||'Não informado'))+'<small>'+esc(x.mapPlaces?((spatialInfo[x.id]?.locations||[]).length>1?spatialInfo[x.id].locations.length+' municípios com pontos':x.mapPlaces):x.municipality||'Sem referência municipal')+'</small></td><td><span class="tag">'+esc(display('category',x.category))+'</span></td><td>'+esc(display('method',x.method||'—'))+'</td><td><span class="status '+((x.status==='Registered'||x.status==='Gold Standard Certified Project'||x.status==='Certificates issued')?'ok':'')+'">'+esc(display('status',x.status))+'</span></td><td>'+esc(x.validationStatus||'Não informado')+'</td><td>'+(x.creditsIssued==null?'—':fmt(Number(x.creditsIssued)))+'</td></tr>').join('');
 $('page').textContent='Página '+page+' de '+pages;$('prev').disabled=page===1;$('next').disabled=page===pages;
 document.querySelectorAll('tbody tr').forEach(tr=>tr.onclick=()=>detail(filtered[+tr.dataset.i]));if(window.updateMap)window.updateMap(filtered);
}
function detail(x,fromHistory=false){
 if(!x)return;
 const dialog=$('detail');if(!dialog.open)detailTrigger=document.activeElement;
 $('detailTag').textContent=x.registry+' · PROJETO '+x.id;
 $('detailTitle').textContent=x.name||'Nome não informado';
 $('detailGrid').className='detailGrid';
 const rows=[['Situação',display('status',x.status)],['Estado',display('state',x.state||x.idesamState)],['Referência municipal do cadastro ou do Idesam',x.municipality],['Local/propriedade',x.siteName],['Precisão da localização',x.locationLevel],['Fonte territorial',x.locationSource],['Desenvolvedor',x.developer],['Atividade',display('category',x.category)],['Metodologia',display('method',x.method)],['Área do projeto (ha, Idesam)',x.projectAreaHa],['Área indicada no registro Verra (ha)',x.registryAreaHa],['Instâncias documentadas no registro Verra',x.registryInstanceDetails],['Nota de conferência das instâncias',x.registryInstanceNote],['Área do território/propriedade (ha, Idesam)',x.territoryAreaHa],['Categoria fundiária (Idesam)',x.landCategory],['Tamanho da área privada (Idesam)',x.privateSize],['Verificação territorial (Idesam)',x.locationVerification],['Validação',x.validationStatus],['Verificação',x.verificationStatus],['Créditos emitidos',x.creditsIssued==null?null:fmt(Number(x.creditsIssued))],['Créditos aposentados',x.creditsRetired==null?null:fmt(Number(x.creditsRetired))],['Estimativa anual do registro (tCO₂e/ano)',x.expectedAnnualTco2e==null?null:fmt(Number(x.expectedAnnualTco2e))],['Base da estimativa anual',x.expectedAnnualBasis],['Remoções esperadas no período',x.projected],['Base da projeção',x.projectedBasis],['Relatórios de validação listados',x.validationReportCount],['Relatórios de verificação listados',x.verificationReportCount],['Dado da fonte atualizado em',x.sourceDataDate],['Data da consulta',x.reviewedDate],['Data de início informada',x.startDate?x.startDate.split('-').reverse().join('/'):null],['Campo de data utilizado',x.startDateBasis],['Área elegível',x.area]].filter(row=>row[1]);
 const primaryLabels=new Set(['Situação','Validação','Verificação','Estado','Município(s)','Desenvolvedor','Atividade','Metodologia','Área do projeto (ha, Idesam)','Área indicada no registro Verra (ha)','Créditos emitidos','Créditos aposentados','Estimativa anual do registro (tCO₂e/ano)','Remoções esperadas no período','Dado da fonte atualizado em','Data da consulta','Data de início informada','Campo de data utilizado']);
 const card=row=>'<div><span>'+esc(row[0])+'</span><p>'+esc(row[1])+'</p></div>';
 const primary=rows.filter(row=>primaryLabels.has(row[0]));
 const extra=rows.filter(row=>!primaryLabels.has(row[0]));const sourceCard=x.reviewSourceUrl?'<div><span>Fonte da revisão</span><p><a href="'+esc(x.reviewSourceUrl)+'" target="_blank" rel="noreferrer">'+esc(x.reviewSourceLabel||'Abrir fonte consultada')+' ↗</a></p></div>':'';const dateCard=x.startDateSourceUrl?'<div><span>Fonte da data</span><p><a href=\"'+esc(x.startDateSourceUrl)+'\" target=\"_blank\" rel=\"noreferrer\">'+esc(x.startDateSourceLabel||'Abrir fonte')+' ↗</a></p></div>':'';
 $('detailGrid').innerHTML=socialDetails(x)+goalDetails(x)+primary.map(card).join('')+sourceCard+dateCard+(extra.length?'<details class="detailMore"><summary>Outras informações do projeto</summary><div class="detailGrid detailExtra">'+extra.map(card).join('')+'</div></details>':'');
 const link=$('detailLink');link.hidden=!x.url;if(x.url)link.href=x.url;else link.removeAttribute('href');link.textContent=`Abrir registro oficial no ${x.registry} ↗`;
 if(!dialog.open){dialog.show();$('closeDetail').focus({preventScroll:true})}dialog.querySelector(".detailContent").scrollTop=0;
 if(!fromHistory)window.rememberArrDetail?.(x.registry+':'+x.id);

}
for(const field of fields)options(field,field);
document.querySelectorAll('[data-filter-field]').forEach(input=>input.addEventListener('change',()=>{page=1;render()}));
$('q').oninput=()=>{page=1;render()};
function clearFilters(){document.querySelectorAll('[data-filter-field]').forEach(input=>input.checked=false);$('q').value='';drill=null;page=1;render();window.syncArrNavigation?.()}
$('clear').onclick=clearFilters;$('clearContext').onclick=clearFilters;$('editFilters').onclick=()=>{window.showArrFilters?.();document.querySelector('.filterPanel').open=true;$('q').focus({preventScroll:true})};
$('prev').onclick=()=>{page--;render()};$('next').onclick=()=>{page++;render()};function closeDetail(fromHistory=false,restoreFocus=true){const dialog=$('detail');if(!dialog.open)return;dialog.close();if(restoreFocus&&detailTrigger?.isConnected&&!detailTrigger.closest('[hidden]'))detailTrigger.focus?.({preventScroll:true});if(!fromHistory)window.forgetArrDetail?.()}
window.closeArrDetail=()=>closeDetail(true,false);
window.restoreArrDetail=key=>{const x=PROJECTS.find(p=>p.registry+':'+p.id===key);if(x)detail(x,true);else closeDetail(true,false)};
$('closeDetail').onclick=()=>closeDetail();
$('detail').addEventListener('cancel',e=>{e.preventDefault();closeDetail()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('detail').open){e.preventDefault();closeDetail();return}const layers=document.querySelector('.mapTools');if(layers?.open){layers.open=false;e.preventDefault()}});
render();

