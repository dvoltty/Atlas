const $=s=>document.querySelector(s);const resultsList=$("#resultsList");let currentQuery="",currentFilter="all",cursor=0,lastCount=0;
const DIMA_ONE_API="https://dima-one-auth.dvoltty.workers.dev",DIMA_ONE_URL="https://dvoltty.github.io/dimaone/",ATLAS_CLIENT_ID="atlas-web",ATLAS_REDIRECT="https://dvoltty.github.io/Atlas/";
function randomB64Url(size=32){const b=new Uint8Array(size);crypto.getRandomValues(b);return btoa(String.fromCharCode(...b)).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");}
async function startDimaOneAuth(mode){const verifier=randomB64Url(48),state=randomB64Url(32),digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier));const challenge=btoa(String.fromCharCode(...new Uint8Array(digest))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");sessionStorage.setItem("atlas_pkce_verifier",verifier);sessionStorage.setItem("atlas_oauth_state",state);const p=new URLSearchParams({screen:mode,client_id:ATLAS_CLIENT_ID,redirect_uri:ATLAS_REDIRECT,state,code_challenge:challenge,code_challenge_method:"S256"});location.assign(DIMA_ONE_URL+"?"+p.toString());}
function showPrivacyGate(){const gate=$("#privacyGate");if(gate){gate.hidden=false;document.body.style.overflow="hidden";}}
function hidePrivacyGate(){const gate=$("#privacyGate");if(gate){gate.hidden=true;document.body.style.overflow="";}}
function renderAtlasUser(user){const actions=$("#authActions"),menu=$("#atlasUserMenu");if(!actions||!menu)return;if(user){actions.hidden=true;menu.hidden=false;$("#atlasUserName").textContent=user.name||user.fullName||user.email;$("#atlasUserInitial").textContent=(user.name||user.fullName||user.email||"A").trim().charAt(0).toUpperCase();hidePrivacyGate();}else{actions.hidden=false;menu.hidden=true;const choice=sessionStorage.getItem("atlas_privacy_session_choice");if(choice){hidePrivacyGate();}else{showPrivacyGate();}}}
function savePrivacyChoice(choice,analytics){localStorage.setItem("atlas_privacy_choice",JSON.stringify({choice,analytics:!!analytics,updatedAt:new Date().toISOString()}));sessionStorage.setItem("atlas_privacy_session_choice",choice);$("#privacyContinue").hidden=false;$("#privacyGuestContinue").hidden=false;$("#privacyAccept").hidden=true;$("#privacyReject").hidden=true;$("#privacyMoreBtn").hidden=true;$("#privacyContinue").focus();}
(()=>{const gate=$("#privacyGate");if(!gate)return;$("#privacyAccept").addEventListener("click",()=>savePrivacyChoice("accept_all",true));$("#privacyReject").addEventListener("click",()=>savePrivacyChoice("reject_optional",false));$("#privacyMoreBtn").addEventListener("click",()=>{const more=$("#privacyMore");more.hidden=!more.hidden;$("#privacyMoreBtn").textContent=more.hidden?"More options":"Hide options";});$("#privacySaveChoices").addEventListener("click",()=>savePrivacyChoice("custom",$("#analyticsConsent").checked));$("#privacyContinue").addEventListener("click",()=>startDimaOneAuth("login"));$("#privacyGuestContinue").addEventListener("click",()=>{sessionStorage.setItem("atlas_privacy_session_choice","guest");hidePrivacyGate();});})();
async function loadAtlasUser(){const token=sessionStorage.getItem("atlas_access_token");if(!token){renderAtlasUser(null);return;}try{const r=await fetch(DIMA_ONE_API+"/api/me",{headers:{Authorization:"Bearer "+token}});if(!r.ok)throw Error("Session expired");const d=await r.json();renderAtlasUser(d.user);}catch{sessionStorage.removeItem("atlas_access_token");sessionStorage.removeItem("atlas_user");renderAtlasUser(null);}}
async function handleAtlasOAuthReturn(){const p=new URLSearchParams(location.search),code=p.get("code"),returnedState=p.get("state");if(!code&&!p.get("error"))return;if(p.get("error")){alert("DIMA ONE sign-in was not completed: "+p.get("error"));history.replaceState({},document.title,location.pathname+location.hash);return;}const expected=sessionStorage.getItem("atlas_oauth_state"),verifier=sessionStorage.getItem("atlas_pkce_verifier");if(!expected||!verifier||returnedState!==expected){alert("The sign-in security check failed. Please try again.");history.replaceState({},document.title,location.pathname+location.hash);return;}try{const r=await fetch(DIMA_ONE_API+"/oauth/token",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({client_id:ATLAS_CLIENT_ID,redirect_uri:ATLAS_REDIRECT,code,code_verifier:verifier})});const d=await r.json();if(!r.ok)throw Error(d.error||"Could not complete sign-in.");sessionStorage.setItem("atlas_access_token",d.access_token);sessionStorage.setItem("atlas_user",JSON.stringify(d.user));sessionStorage.removeItem("atlas_oauth_state");sessionStorage.removeItem("atlas_pkce_verifier");history.replaceState({},document.title,location.pathname+location.hash);renderAtlasUser(d.user);}catch(e){alert(e.message);history.replaceState({},document.title,location.pathname+location.hash);}}
$("#year").textContent=new Date().getFullYear();

// ATLAS by DIMA app launcher and planned services
const atlasServiceGroups=[
 ["DIMA Office","Mail","Calendar","Contacts","Drive","Docs","Sheets","Slides","Forms","Drawings"],
 ["DIMA Communication","Meet","Chat","Messages","Groups","Voice"],
 ["DIMA Intelligence","AI assistant","Notebook","Search","Lens","Scholar","Books","Trends","Alerts","Finance"],
 ["DIMA Maps & Travel","Maps","Earth","My Maps","Street View","Travel"],
 ["DIMA Media","Video","Music","Kids","Creator Studio","Photos","News","Arts & Culture"],
 ["DIMA Device & Utilities","Browser","Remote Desktop","App Store","Books","Games","Files","Keyboard","Translate","Authenticator","Password Manager","Wallet","Home","Fit","Family","Find Hub","Wellbeing","Safety","Recorder"],
 ["DIMA Publishing & Learning","Blogger","Sites","Classroom","Tasks","Keep","Vids"]
];
function showComingSoon(){const overlay=$("#comingOverlay");if(overlay){overlay.hidden=false;document.body.style.overflow="hidden";}}
function hideComingSoon(){const overlay=$("#comingOverlay");if(overlay){overlay.hidden=true;document.body.style.overflow="";}}
function renderAtlasServices(){
 const list=$("#atlasAppsList");if(!list)return;
 list.innerHTML=atlasServiceGroups.map(([group,...items],index)=>'<section class="apps-group"><h3>'+clean(group)+'</h3><div class="apps-group-grid">'+items.map((item,n)=>'<button type="button" class="apps-service" data-service="'+clean(item)+'"><span class="apps-service-icon">'+clean(item.charAt(0))+'</span><span>'+clean(item)+'</span><small>Coming soon</small></button>').join("")+'</div></section>').join("");
 list.querySelectorAll("[data-service]").forEach(btn=>btn.addEventListener("click",showComingSoon));
}
(()=>{
 const toggle=$("#atlasAppsToggle"),panel=$("#atlasAppsPanel");
 if(!toggle||!panel)return;
 renderAtlasServices();
 function setOpen(open){panel.hidden=!open;toggle.setAttribute("aria-expanded",String(open));}
 toggle.addEventListener("click",()=>setOpen(panel.hidden));
 $("#atlasAppsClose").addEventListener("click",()=>setOpen(false));
 document.addEventListener("click",e=>{if(!panel.hidden&&!panel.contains(e.target)&&!toggle.contains(e.target))setOpen(false);});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden)setOpen(false);});
})();
$("#aiModeTrigger")?.addEventListener("click",showComingSoon);
document.querySelectorAll("[data-ai-coming]").forEach(btn=>btn.addEventListener("click",showComingSoon));
$("#comingClose")?.addEventListener("click",hideComingSoon);
$("#comingDone")?.addEventListener("click",hideComingSoon);
$("#comingOverlay")?.addEventListener("click",e=>{if(e.target.id==="comingOverlay")hideComingSoon();});

$("#menuToggle").addEventListener("click",()=>document.querySelector(".topbar").classList.toggle("nav-open"));
function clean(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function abstractText(inv){if(!inv)return "";const words=[];for(const [word,positions] of Object.entries(inv))for(const p of positions)words[p]=word;return words.filter(Boolean).join(" ");}
function kind(w){const t=(w.type||"").toLowerCase();if(t.includes("book"))return "book";if(t.includes("thesis")||t.includes("dissertation"))return "thesis";return "article";}
function renderItem(w){const title=clean(w.title||"Untitled scholarly work"),authors=(w.authorships||[]).slice(0,4).map(a=>a.author?.display_name).filter(Boolean).join(", ");const year=w.publication_year||"Year unavailable";const venue=w.primary_location?.source?.display_name||w.host_venue?.display_name||"Academic publication";const doi=w.doi;const oa=w.open_access?.oa_url;const landing=w.primary_location?.landing_page_url||doi||oa;const desc=clean(abstractText(w.abstract_inverted_index)).slice(0,460);const type=kind(w);const detailPayload=encodeURIComponent(JSON.stringify({title:w.title||"Untitled scholarly work",authors,venue,year,desc:abstractText(w.abstract_inverted_index)||"Abstract not available in this record.",landing:landing||"https://openalex.org/"+w.id?.split("/").pop(),doi,oa,type}));return `<article class="result-item"><h3><a href="${clean(landing||"https://openalex.org/"+w.id?.split("/").pop())}" target="_blank" rel="noopener">${title}</a><span class="tag">${type}</span></h3><div class="result-meta">${clean(authors||"Author details unavailable")} · ${clean(venue)} · ${year}</div><p>${desc||"Abstract not available in this record. Open the source to view publication details and access options."}</p><div class="result-actions">${oa?'<a href="'+clean(oa)+'" target="_blank" rel="noopener">Open access full text ↗</a>':""}${doi?'<a href="'+clean(doi)+'" target="_blank" rel="noopener">DOI ↗</a>':""}<a href="https://scholar.google.com/scholar?q=${encodeURIComponent(w.title||"")}" target="_blank" rel="noopener">Find on Google Scholar ↗</a><button type="button" class="result-details-btn" data-result-detail="${detailPayload}">Quick view ⊕</button></div></article>`;}
function showEmpty(title,desc){resultsList.innerHTML='<div class="empty-state"><div class="empty-symbol">⌕</div><h3>'+clean(title)+'</h3><p>'+clean(desc)+'</p></div>';}
async function search(reset=true){if(reset){cursor=0;lastCount=0;resultsList.innerHTML="";}const q=currentQuery;if(!q)return;$("#resultCaption").textContent='Searching scholarly works for “'+q+'”…';$("#loadMoreWrap").hidden=true;const year=$("#fromYear").value;const typeFilter=currentFilter==="all"?"":currentFilter==="article"?"&filter=type:article":currentFilter==="book"?"&filter=type:book": "&filter=type:dissertation";const yearFilter=year?'&filter=from_publication_date:'+encodeURIComponent(year+'-01-01'):"";const url='https://api.openalex.org/works?search='+encodeURIComponent(q)+'&sort=relevance_score:desc&per-page=10&cursor='+encodeURIComponent(cursor||"*")+typeFilter+yearFilter;try{const res=await fetch(url);if(!res.ok)throw new Error('Academic search service returned '+res.status);const data=await res.json();cursor=data.meta?.next_cursor;lastCount=data.meta?.count||0;const works=data.results||[];if(reset&&works.length===0){showEmpty("No results found","Try a broader search term or remove some filters.");}else{resultsList.insertAdjacentHTML("beforeend",works.map(renderItem).join(""));}$("#resultCaption").textContent=(lastCount.toLocaleString()+" scholarly records found for “"+q+"”. Results are provided by OpenAlex.");$("#loadMoreWrap").hidden=!cursor||works.length===0;}catch(e){if(reset)showEmpty("Search temporarily unavailable","Please try again in a moment, or use Google Scholar as an alternative.");$("#resultCaption").textContent="Could not connect to the academic search service.";}}
// Rotating discovery prompts: motion pauses for reduced-motion users.
(()=>{
 const lines=["Discover research that moves your ideas forward.","Find textbooks and study materials for your next exam.","Explore scholarships that can open new doors.","Learn from courses created by leading institutions.","Follow ideas, discoveries and education news worldwide.","Turn one question into a deeper learning journey."];
 const target=$("#atlasRotatingLine");if(!target)return;let n=0;setInterval(()=>{n=(n+1)%lines.length;target.classList.add("is-changing");setTimeout(()=>{target.textContent=lines[n];target.classList.remove("is-changing")},220)},3400);
})();
(()=>{
 const overlay=$("#resultDetailOverlay");if(!overlay)return;
 const close=()=>{overlay.classList.remove("is-open");overlay.setAttribute("aria-hidden","true");document.body.style.overflow="";};
 resultsList.addEventListener("click",e=>{const btn=e.target.closest("[data-result-detail]");if(!btn)return;try{const d=JSON.parse(decodeURIComponent(btn.dataset.resultDetail));$("#detailTitle").textContent=d.title;$("#detailMeta").textContent=[d.authors,d.venue,d.year,d.type].filter(Boolean).join(" · ");$("#detailAbstract").textContent=d.desc;$("#detailLinks").innerHTML=[d.landing?'<a target="_blank" rel="noopener" href="'+clean(d.landing)+'">Open original source ↗</a>':"",d.oa?'<a target="_blank" rel="noopener" href="'+clean(d.oa)+'">Open access full text ↗</a>':"",d.doi?'<a target="_blank" rel="noopener" href="'+clean(d.doi)+'">View DOI ↗</a>':""].join("");overlay.classList.add("is-open");overlay.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";}catch{}});
 $("#detailClose").addEventListener("click",close);overlay.addEventListener("click",e=>{if(e.target===overlay)close()});document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
})();
$("#searchForm").addEventListener("submit",e=>{e.preventDefault();const q=$("#query").value.trim();if(!q)return;currentQuery=q;currentFilter="all";document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter==="all"));search();$("#results").scrollIntoView({behavior:"smooth",block:"start"});});
document.querySelectorAll("[data-query]").forEach(b=>b.addEventListener("click",()=>{$("#query").value=b.dataset.query;$("#searchForm").requestSubmit();}));
document.querySelectorAll(".quick-card[data-search]").forEach(b=>b.addEventListener("click",()=>{$("#query").value=b.dataset.search;$("#searchForm").requestSubmit();}));
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");currentFilter=b.dataset.filter;if(currentQuery)search();}));
$("#fromYear").addEventListener("change",()=>{if(currentQuery)search();});$("#loadMore").addEventListener("click",()=>search(false));
/* Premium interactions: reveal-on-scroll and account panel preview */
(()=>{
 const overlay=document.querySelector("#authOverlay");
 if(!overlay)return;
 const loginForm=document.querySelector("#loginForm"),signupForm=document.querySelector("#signupForm");
 const title=document.querySelector("#authTitle"),subtitle=document.querySelector("#authSubtitle");
 const feedback=document.querySelector("#authFeedback"),switcher=document.querySelector("#authSwitch");
 let activeMode="login";
 function setMode(mode){
  activeMode=mode;feedback.textContent="";
  const signup=mode==="signup";
  loginForm.hidden=signup;signupForm.hidden=!signup;
  title.textContent=signup?"Create your account":"Welcome back";
  subtitle.textContent=signup?"Build your personal academic space.":"Continue your journey of discovery.";
  document.querySelectorAll("[data-auth-tab]").forEach(tab=>tab.classList.toggle("active",tab.dataset.authTab===mode));
  switcher.innerHTML=signup?'Already have an account? <button type="button" data-auth-open="login">Log in</button>':'New to ATLAS? <button type="button" data-auth-open="signup">Create an account</button>';
  switcher.querySelector("button").addEventListener("click",()=>setMode(signup?"login":"signup"));
 }
 function open(mode){startDimaOneAuth(mode);}
 function close(){overlay.classList.remove("is-open");overlay.setAttribute("aria-hidden","true");document.body.style.overflow="";}
 document.querySelectorAll("[data-auth-open]").forEach(btn=>btn.addEventListener("click",()=>open(btn.dataset.authOpen)));
 document.querySelectorAll("[data-auth-tab]").forEach(btn=>btn.addEventListener("click",()=>setMode(btn.dataset.authTab)));
 document.querySelector("#authClose").addEventListener("click",close);
 overlay.addEventListener("click",e=>{if(e.target===overlay)close();});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&overlay.classList.contains("is-open"))close();});
 overlay.querySelectorAll(".password-toggle").forEach(btn=>btn.addEventListener("click",()=>{
  const input=btn.parentElement.querySelector("input");const reveal=input.type==="password";input.type=reveal?"text":"password";btn.textContent=reveal?"Hide":"Show";
 }));
 loginForm.addEventListener("submit",e=>{e.preventDefault();startDimaOneAuth("login");});
 signupForm.addEventListener("submit",e=>{e.preventDefault();startDimaOneAuth("signup");});
 document.querySelector("#forgotPassword").addEventListener("click",()=>{startDimaOneAuth("login");});
})();
(()=>{
 const items=document.querySelectorAll(".reveal");
 if(!("IntersectionObserver" in window)){items.forEach(el=>el.classList.add("is-visible"));return;}
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}}),{threshold:.08});
 items.forEach(el=>observer.observe(el));
})();

$("#atlasLogout")?.addEventListener("click",async()=>{const token=sessionStorage.getItem("atlas_access_token");if(token){try{await fetch(DIMA_ONE_API+"/api/logout",{method:"POST",headers:{Authorization:"Bearer "+token}});}catch{}}sessionStorage.removeItem("atlas_access_token");sessionStorage.removeItem("atlas_user");renderAtlasUser(null);});
handleAtlasOAuthReturn().then(loadAtlasUser);

(()=>{const input=document.getElementById("dimaNetworkSearch"),cards=[...document.querySelectorAll("[data-network-card]")];if(!input)return;input.addEventListener("input",()=>{const q=input.value.trim().toLowerCase();cards.forEach(card=>{card.hidden=!!q&&!card.dataset.search.includes(q)})});})();
