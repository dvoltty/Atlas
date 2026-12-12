/* ATLAS VNext navigation and ecosystem controls */
(()=>{
 const groups=[...document.querySelectorAll(".atlas-nav-group")];
 const closeMenus=except=>groups.forEach(g=>{if(g!==except){g.classList.remove("is-open");g.querySelector(".atlas-nav-trigger")?.setAttribute("aria-expanded","false");}});
 groups.forEach(group=>{
  const trigger=group.querySelector(".atlas-nav-trigger");
  trigger?.addEventListener("click",e=>{e.stopPropagation();const open=!group.classList.contains("is-open");closeMenus(group);group.classList.toggle("is-open",open);trigger.setAttribute("aria-expanded",String(open));});
  group.querySelectorAll("a,button:not(.atlas-nav-trigger)").forEach(item=>item.addEventListener("click",()=>closeMenus()));
 });
 document.addEventListener("click",e=>{if(!e.target.closest(".atlas-nav-group"))closeMenus();});
 document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenus();});
 document.getElementById("atlasSearchShortcut")?.addEventListener("click",()=>{document.getElementById("query")?.focus();document.getElementById("search")?.scrollIntoView({behavior:"smooth",block:"start"});});
 document.querySelectorAll("[data-open-calendar]").forEach(btn=>btn.addEventListener("click",()=>document.getElementById("calendarOpen")?.click()));
 document.getElementById("openNetworkDirectory")?.addEventListener("click",()=>{const toggle=document.getElementById("dimaNetworkToggle");if(toggle){if(toggle.getAttribute("aria-expanded")!=="true")toggle.click();}else document.getElementById("dima-network")?.scrollIntoView({behavior:"smooth"});});
 const search=document.getElementById("atlasMegaNetworkSearch"),cards=[...document.querySelectorAll("[data-platform-card]")],filters=[...document.querySelectorAll("[data-network-filter]")];
 let activeCategory="all";
 function filterPlatforms(){const q=(search?.value||"").trim().toLowerCase();cards.forEach(card=>{const category=(card.dataset.category||"").toLowerCase(),hay=(card.dataset.search||"").toLowerCase()+" "+card.textContent.toLowerCase();card.hidden=!(categoryMatches(category)&&(!q||hay.includes(q)));});}
 function categoryMatches(category){return activeCategory==="all"||category===activeCategory;}
 search?.addEventListener("input",filterPlatforms);
 filters.forEach(btn=>btn.addEventListener("click",()=>{activeCategory=btn.dataset.networkFilter;filters.forEach(x=>x.classList.toggle("active",x===btn));filterPlatforms();}));
 const collapseRail=document.getElementById("railCollapse");
 if(localStorage.getItem("atlas_rail_expanded")==="true"){document.body.classList.add("rail-expanded");if(collapseRail){collapseRail.textContent="›";collapseRail.setAttribute("aria-expanded","true");}}
 collapseRail?.addEventListener("click",()=>localStorage.setItem("atlas_rail_expanded",String(document.body.classList.contains("rail-expanded"))));
 const rail=document.getElementById("atlasRail");
 if(rail){
  const nav=rail.querySelector(".rail-links");
  if(nav&&!nav.querySelector('[data-vnext-nav="account"]')){
   const extra=document.createElement("div");extra.className="rail-vnext-extra";extra.innerHTML='<div class="side-label">ACCOUNT & SETTINGS</div><button class="rail-link" type="button" data-auth-open="login"><span>◉</span><b>Account</b></button><button class="rail-link" type="button" id="railSettingsShortcut"><span>⚙</span><b>Settings</b></button>';
   nav.appendChild(extra);
   extra.querySelector("#railSettingsShortcut")?.addEventListener("click",()=>document.getElementById("railThemeFocus")?.click());
   extra.querySelector("[data-auth-open]")?.addEventListener("click",e=>{e.preventDefault();document.querySelector('#authActions [data-auth-open="login"]')?.click();});
  }
  rail.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>document.body.classList.remove("rail-open")));
 }
 const progress=document.createElement("div");progress.className="atlas-vnext-progress";progress.setAttribute("aria-hidden","true");document.body.appendChild(progress);
 let ticking=false;function updateProgress(){const max=document.documentElement.scrollHeight-window.innerHeight;progress.style.width=(max>0?Math.min(100,window.scrollY/max*100):0)+"%";ticking=false;}
 window.addEventListener("scroll",()=>{if(!ticking){requestAnimationFrame(updateProgress);ticking=true;}},{passive:true});updateProgress();
})();