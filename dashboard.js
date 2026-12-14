(()=> {
 const links=[...document.querySelectorAll("[data-app-page]")];
 const pages=[...document.querySelectorAll(".appPage[id]")];
 function showPage(id,scroll=true){
  const target=document.getElementById(id);
  if(!target||!target.classList.contains("appPage"))return;
  pages.forEach(page=>page.hidden=page!==target);
  links.forEach(link=>{
   const active=link.dataset.appPage===id;
   if(active)link.setAttribute("aria-current","page");
   else link.removeAttribute("aria-current");
  });
  if(location.hash!=="#"+id)history.replaceState(null,"","#"+id);
  if(scroll)window.scrollTo({top:0,behavior:"smooth"});
 }
 links.forEach(link=>link.addEventListener("click",event=>{
  event.preventDefault();
  showPage(link.dataset.appPage);
 }));
 window.setDashboardSection=id=>{
  const page=(id==="metodologias"||id==="projetos"||id==="fontes")?"dados":"painel";
  showPage(page,false);
  const section=document.getElementById(id);
  if(section&&id!=="panorama")requestAnimationFrame(()=>section.scrollIntoView({behavior:"smooth",block:"start"}));
 };
 const initial=location.hash.slice(1);
 showPage(["mapa","painel","dados"].includes(initial)?initial:"mapa",false);
})();