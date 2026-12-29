(()=>{
 const links=[...document.querySelectorAll('[data-app-page]')];
 const pages=[...document.querySelectorAll('.appPage[id]')];
 const valid=id=>['mapa','painel','dados'].includes(id);
 let currentPage='mapa';
 const key=()=>window.getArrDrillKey?.()||null;
 const state=(detail=null,scroll=window.scrollY)=>({arrNavigation:true,page:currentPage,drillKey:key(),detail,scroll});
 function showPage(id,scroll=true){
  if(!valid(id))return;
  currentPage=id;pages.forEach(page=>page.hidden=page.id!==id);
  links.forEach(link=>{if(link.dataset.appPage===id)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')});
  if(id==='mapa')window.refreshArrMap?.();
  if(scroll)window.scrollTo({top:0,behavior:'auto'});
 }
 function navigate(id,{replace=false,top=true}={}){
  if(!valid(id))return;
  const previous=history.state;
  const same=previous?.page===id&&previous?.drillKey===key()&&!previous?.detail;
  if(previous?.arrNavigation&&!previous.detail)history.replaceState({...previous,scroll:window.scrollY},'');
  window.closeArrDetail?.();showPage(id,top);
  const next=state(null,top?0:window.scrollY);
  if(replace||previous?.detail||same)history.replaceState(next,'','#'+id);
  else history.pushState(next,'','#'+id);
 }
 links.forEach(link=>link.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();navigate(link.dataset.appPage);
 }));
 window.arrNavigationLocation=()=>({page:currentPage,scroll:window.scrollY});
 window.setDashboardSection=id=>{
  const page=['metodologias','projetos','fontes'].includes(id)?'dados':'painel';
  navigate(page,{top:false});
  const section=document.getElementById(id);
  if(section)requestAnimationFrame(()=>section.scrollIntoView({behavior:'auto',block:'start'}));
 };
 window.showArrFilters=()=>{navigate('mapa');requestAnimationFrame(()=>document.querySelector('.dashboardSidebar')?.scrollIntoView({block:'start'}))};
 window.arrReturnToChart=origin=>{navigate(origin.page,{replace:true,top:false});requestAnimationFrame(()=>window.scrollTo({top:origin.scroll||0,behavior:'auto'}))};
 window.syncArrNavigation=()=>{history.replaceState(state(history.state?.detail||null),'','#'+currentPage)};
 window.rememberArrDetail=detail=>{
  if(history.state?.detail)history.replaceState(state(detail),'','#'+currentPage);
  else{history.replaceState(state(),'','#'+currentPage);history.pushState(state(detail),'','#'+currentPage)}
 };
 window.forgetArrDetail=()=>{
  if(history.state?.detail)history.back();
 };
 function restore(e){
  const s=e.state;
  if(s?.arrNavigation&&valid(s.page)){
   window.restoreArrDrill?.(s.drillKey);
   showPage(s.page,false);
   if(s.detail)window.restoreArrDetail?.(s.detail);else window.closeArrDetail?.();
   requestAnimationFrame(()=>window.scrollTo({top:s.scroll||0,behavior:'auto'}));
  }else{
   window.closeArrDetail?.();window.restoreArrDrill?.(null);
   const id=location.hash.slice(1);showPage(valid(id)?id:'mapa');
   history.replaceState(state(),'','#'+currentPage);
  }
 }
 window.addEventListener('popstate',restore);
 window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(valid(id)&&id!==currentPage){window.closeArrDetail?.();showPage(id);history.replaceState(state(),'','#'+id)}});
 history.scrollRestoration='manual';
 const initial=location.hash.slice(1);showPage(valid(initial)?initial:'mapa',false);
 history.replaceState(state(),'','#'+currentPage);
})();
