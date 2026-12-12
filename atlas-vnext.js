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
 const progress=document.createElement("div");progress.className="atlas-vnext-progress";progress.setAttribute("aria-hidden","true");document.body.appendChild(progress);
 let ticking=false;function updateProgress(){const max=document.documentElement.scrollHeight-window.innerHeight;progress.style.width=(max>0?Math.min(100,window.scrollY/max*100):0)+"%";ticking=false;}
 window.addEventListener("scroll",()=>{if(!ticking){requestAnimationFrame(updateProgress);ticking=true;}},{passive:true});updateProgress();
})();

/* Simplified navigation interactions and responsive account access */
(()=>{
 const nav=document.getElementById("atlasPrimaryNav"),toggle=document.getElementById("mobileRailOpen"),mobileAccount=document.getElementById("atlasMobileAccount");
 const auth=document.getElementById("authActions"),account=document.getElementById("atlasAccountWrap"),accountMenu=document.getElementById("atlasAccountMenu"),accountTrigger=document.getElementById("atlasAccountTrigger"),tools=document.querySelector(".atlas-header-tools");
 const mobile=window.matchMedia("(max-width:900px)");
 function placeAccount(){if(!mobileAccount||!auth||!account)return;if(mobile.matches){mobileAccount.append(auth,account);}else{tools.insertBefore(auth,account);tools.insertBefore(account,toggle);}}
 placeAccount();mobile.addEventListener?.("change",placeAccount);
 toggle?.addEventListener("click",()=>{const open=nav.classList.toggle("is-mobile-open");toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Close navigation menu":"Open navigation menu");toggle.textContent=open?"×":"☰";});
 accountTrigger?.addEventListener("click",()=>{const open=accountMenu.hidden;accountMenu.hidden=!open;accountTrigger.setAttribute("aria-expanded",String(open));});
 document.addEventListener("click",e=>{if(account&&!account.contains(e.target)){accountMenu.hidden=true;accountTrigger?.setAttribute("aria-expanded","false");}});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"){nav?.classList.remove("is-mobile-open");toggle?.setAttribute("aria-expanded","false");toggle&&(toggle.textContent="☰");accountMenu&&(accountMenu.hidden=true);accountTrigger?.setAttribute("aria-expanded","false");}});
 document.getElementById("atlasSearchMenuAction")?.addEventListener("click",()=>{document.getElementById("query")?.focus();document.getElementById("search")?.scrollIntoView({behavior:"smooth",block:"start"});});
 document.getElementById("atlasNetworkMenuLink")?.addEventListener("click",()=>document.getElementById("dimaNetworkToggle")?.click());
 document.getElementById("atlasAccountNetwork")?.addEventListener("click",()=>document.getElementById("dimaNetworkToggle")?.click());
 const dashboard=()=>document.getElementById("atlasDashboardOpen")?.click();
 document.getElementById("atlasProfileOpen")?.addEventListener("click",dashboard);
 document.getElementById("atlasSettingsOpen")?.addEventListener("click",dashboard);
 document.querySelectorAll("#atlasPrimaryNav a").forEach(a=>a.addEventListener("click",()=>{if(a.hash&&a.hash!=="#dima-network"){nav.classList.remove("is-mobile-open");toggle?.setAttribute("aria-expanded","false");toggle&&(toggle.textContent="☰");}}));
})();
