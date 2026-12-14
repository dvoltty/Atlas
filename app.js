const $=s=>document.querySelector(s);const resultsList=$("#resultsList");let currentQuery="",currentFilter="all",cursor=0,lastCount=0,lastSearchContext=[];
const DIMA_ONE_API="https://dima-one-auth.dvoltty.workers.dev",DIMA_ONE_URL="https://dvoltty.github.io/dimaone/",ATLAS_CLIENT_ID="atlas-web",ATLAS_REDIRECT="https://dvoltty.github.io/Atlas/";
function randomB64Url(size=32){const b=new Uint8Array(size);crypto.getRandomValues(b);return btoa(String.fromCharCode(...b)).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");}
async function startDimaOneAuth(mode){const verifier=randomB64Url(48),state=randomB64Url(32),digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier));const challenge=btoa(String.fromCharCode(...new Uint8Array(digest))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");sessionStorage.setItem("atlas_pkce_verifier",verifier);sessionStorage.setItem("atlas_oauth_state",state);const p=new URLSearchParams({screen:mode,client_id:ATLAS_CLIENT_ID,redirect_uri:ATLAS_REDIRECT,state,code_challenge:challenge,code_challenge_method:"S256"});location.assign(DIMA_ONE_URL+"?"+p.toString());}
function showPrivacyGate(){const gate=$("#privacyGate");if(gate){gate.hidden=false;document.body.style.overflow="hidden";}}
function hidePrivacyGate(){const gate=$("#privacyGate");if(gate){gate.hidden=true;document.body.style.overflow="";}}
function renderAtlasUser(user){const actions=$("#authActions"),menu=$("#atlasUserMenu");if(!actions||!menu)return;if(user){actions.hidden=true;menu.hidden=false;$("#atlasUserName").textContent=user.name||user.fullName||user.email;$("#atlasUserInitial").textContent=(user.name||user.fullName||user.email||"A").trim().charAt(0).toUpperCase();renderAtlasDashboard(user);hidePrivacyGate();}else{actions.hidden=false;menu.hidden=true;$("#atlasDashboard").hidden=true;let saved=false;try{saved=!!localStorage.getItem("atlas_privacy_choice");}catch{}const choice=sessionStorage.getItem("atlas_privacy_session_choice");if(choice||saved){hidePrivacyGate();}else{showPrivacyGate();}}}
function renderAtlasDashboard(user){const panel=$("#atlasDashboard");if(!panel)return;panel.hidden=false;$("#atlasDashboardName").textContent=user.name||user.fullName||"Student";$("#atlasDashboardEmail").textContent=user.email||"Your DIMA ONE identity is connected to ATLAS.";const recent=JSON.parse(localStorage.getItem("atlas_recent_searches")||"[]");const list=$("#atlasRecentSearches");list.innerHTML=recent.length?recent.map(q=>'<button type="button" class="atlas-recent-search" data-recent-query="'+clean(q)+'">'+clean(q)+' <span>↗</span></button>').join(""):'<p>Your recent searches will appear here as you explore ATLAS.</p>';list.querySelectorAll("[data-recent-query]").forEach(btn=>btn.addEventListener("click",()=>{$("#query").value=btn.dataset.recentQuery;$("#searchForm").requestSubmit();window.scrollTo({top:0,behavior:"smooth"});}));panel.scrollIntoView({behavior:"smooth",block:"start"});}
function savePrivacyChoice(choice,analytics){localStorage.setItem("atlas_privacy_choice",JSON.stringify({choice,analytics:!!analytics,updatedAt:new Date().toISOString()}));sessionStorage.setItem("atlas_privacy_session_choice",choice);$("#privacyContinue").hidden=false;$("#privacyGuestContinue").hidden=false;$("#privacyAccept").hidden=true;$("#privacyReject").hidden=true;$("#privacyMoreBtn").hidden=true;$("#privacyContinue").focus();}
(()=>{const gate=$("#privacyGate");if(!gate)return;$("#privacyAccept").addEventListener("click",()=>savePrivacyChoice("accept_all",true));$("#privacyReject").addEventListener("click",()=>savePrivacyChoice("reject_optional",false));$("#privacyMoreBtn").addEventListener("click",()=>{const more=$("#privacyMore");more.hidden=!more.hidden;$("#privacyMoreBtn").textContent=more.hidden?"More options":"Hide options";});$("#privacySaveChoices").addEventListener("click",()=>savePrivacyChoice("custom",$("#analyticsConsent").checked));$("#privacyContinue").addEventListener("click",()=>startDimaOneAuth("login"));$("#privacyGuestContinue").addEventListener("click",()=>{sessionStorage.setItem("atlas_privacy_session_choice","guest");hidePrivacyGate();});})();
async function loadAtlasUser(){const token=localStorage.getItem("atlas_access_token")||sessionStorage.getItem("atlas_access_token")||localStorage.getItem("dima_one_session")||sessionStorage.getItem("dima_one_session");if(!token){renderAtlasUser(null);return;}try{const r=await fetch(DIMA_ONE_API+"/api/me",{headers:{Authorization:"Bearer "+token}});if(!r.ok)throw Error("Session expired");const d=await r.json();if(!d.user)throw Error("Account unavailable");(localStorage.getItem("dima_one_session")?localStorage:sessionStorage).setItem("atlas_access_token",token);(localStorage.getItem("dima_one_session")?localStorage:sessionStorage).setItem("atlas_user",JSON.stringify(d.user));renderAtlasUser(d.user);}catch{localStorage.removeItem("atlas_access_token");localStorage.removeItem("atlas_user");sessionStorage.removeItem("atlas_access_token");sessionStorage.removeItem("atlas_user");renderAtlasUser(null);}}
async function handleAtlasOAuthReturn(){const p=new URLSearchParams(location.search),code=p.get("code"),returnedState=p.get("state");if(!code&&!p.get("error"))return;if(p.get("error")){alert("DIMA ONE sign-in was not completed: "+p.get("error"));history.replaceState({},document.title,location.pathname+location.hash);return;}const expected=sessionStorage.getItem("atlas_oauth_state"),verifier=sessionStorage.getItem("atlas_pkce_verifier");if(!expected||!verifier||returnedState!==expected){alert("The sign-in security check failed. Please try again.");history.replaceState({},document.title,location.pathname+location.hash);return;}try{const r=await fetch(DIMA_ONE_API+"/oauth/token",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({client_id:ATLAS_CLIENT_ID,redirect_uri:ATLAS_REDIRECT,code,code_verifier:verifier,rememberMe:!!localStorage.getItem("dima_one_session")})});const d=await r.json();if(!r.ok)throw Error(d.error||"Could not complete sign-in.");(localStorage.getItem("dima_one_session")?localStorage:sessionStorage).setItem("atlas_access_token",d.access_token);(localStorage.getItem("dima_one_session")?localStorage:sessionStorage).setItem("atlas_user",JSON.stringify(d.user));sessionStorage.removeItem("atlas_oauth_state");sessionStorage.removeItem("atlas_pkce_verifier");history.replaceState({},document.title,location.pathname+location.hash);renderAtlasUser(d.user);}catch(e){alert(e.message);history.replaceState({},document.title,location.pathname+location.hash);}}
$("#year").textContent=new Date().getFullYear();

// ATLAS by DIMA app launcher and planned services
const atlasServiceGroups=[
 ["DIMA Office","Mail","Calendar","Contacts","Drive","Docs","Sheets","Slides","Forms","Drawings"],
 ["DIMA Communication","Meet","Chat","Messages","Groups","Voice"],
 ["DIMA Intelligence","AI assistant","Notebook","Search","Lens","Scholar","Books","Trends","Alerts","Finance"],
 ["DIMA Maps & Travel","Maps","Earth","My Maps","Street View","Travel"],
 ["DIMA Media","Video","Music","Kids","Creator Studio","Photos","News","Arts & Culture"],
 ["DIMA Device & Utilities","Calculator","Currency converter","Unit converter","Percentage calculator","Calendar","World clock","Browser","Remote Desktop","App Store","Books","Games","Files","Keyboard","Translate","Authenticator","Password Manager","Wallet","Home","Fit","Family","Find Hub","Wellbeing","Safety","Recorder"],
 ["DIMA Publishing & Learning","Blogger","Sites","Classroom","Tasks","Keep","Vids"]
];
function showComingSoon(){const overlay=$("#comingOverlay");if(overlay){overlay.hidden=false;document.body.style.overflow="hidden";}}
function hideComingSoon(){const overlay=$("#comingOverlay");if(overlay){overlay.hidden=true;document.body.style.overflow="";}}
function renderAtlasServices(){
 const list=$("#atlasAppsList");if(!list)return;
 const ready=new Set(["Calculator","Currency converter","Unit converter","Percentage calculator"]);
 list.innerHTML=atlasServiceGroups.map(([group,...items])=>'<section class="apps-group"><h3>'+clean(group)+'</h3><div class="apps-group-grid">'+items.map(item=>'<button type="button" class="apps-service" data-service="'+clean(item)+'"><span class="apps-service-icon">'+clean(item.charAt(0))+'</span><span>'+clean(item)+'</span><small>'+(ready.has(item)?"Available now":"Coming soon")+'</small></button>').join("")+'</div></section>').join("");
 list.querySelectorAll("[data-service]").forEach(btn=>btn.addEventListener("click",()=>{if(ready.has(btn.dataset.service)){hideComingSoon();document.getElementById("tools")?.scrollIntoView({behavior:"smooth",block:"start"});}else showComingSoon();}));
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
function closeAtlasAi(){const overlay=$("#atlasAiOverlay");if(!overlay)return;overlay.classList.remove("is-open");overlay.setAttribute("aria-hidden","true");document.body.style.overflow="";}
function openAtlasAi(prefill=""){const overlay=$("#atlasAiOverlay");if(!overlay)return;overlay.classList.add("is-open");overlay.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";const topic=currentQuery||$("#query").value.trim();const researchSources=window.__ATLAS_EXAM_SEARCH_CONTEXT__||lastSearchContext;$("#atlasAiContext").textContent=topic?"Current ATLAS topic: "+topic+" · "+researchSources.length+" examination and web sources attached.":"Examination AI Mode · ask about questions, subjects and solutions.";const sourceBox=$("#atlasAiSources");sourceBox.innerHTML="";sourceBox.hidden=!researchSources.length;researchSources.slice(0,8).forEach(source=>{if(!source.url)return;let url;try{url=new URL(source.url);if(url.protocol!=="https:")return;}catch{return;}const link=document.createElement("a");link.href=url.href;link.target="_blank";link.rel="noopener noreferrer";link.textContent=(source.title||"Research source")+" ↗";sourceBox.appendChild(link);});if(prefill){$("#atlasAiInput").value=prefill;}setTimeout(()=>$("#atlasAiInput").focus(),80);}
$("#aiModeTrigger")?.addEventListener("click",()=>openAtlasAi((currentQuery||$("#query").value.trim())?"Explain the examination topic “"+(currentQuery||$("#query").value.trim())+"” using the indexed questions where relevant.":""));
document.querySelectorAll("[data-open-ai]").forEach(btn=>btn.addEventListener("click",()=>openAtlasAi((currentQuery||$("#query").value.trim())?"Explain the ATLAS examination search results for “"+(currentQuery||$("#query").value.trim())+"”.":"")));
$("#atlasAiClose")?.addEventListener("click",closeAtlasAi);
$("#atlasAiOverlay")?.addEventListener("click",e=>{if(e.target.id==="atlasAiOverlay")closeAtlasAi();});
const atlasAiHistory=[];

function atlasMarkdownInline(value){
 let s=String(value??"").replace(/\\r/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
 s=s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
 s=s.replace(/\*\*(.+?)\*\*/gs,"<strong>$1</strong>").replace(/__(.+?)__/gs,"<strong>$1</strong>");
 s=s.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g,"<em>$1</em>").replace(/`([^`]+)`/g,"<code>$1</code>");
 return s;
}
function atlasMarkdownHtml(markdown){
 const lines=String(markdown??"").replace(/\r/g,"").split("\n"),out=[];
 let paragraph=[],list=null,quote=[];
 const flushP=()=>{if(paragraph.length){out.push("<p>"+paragraph.map(atlasMarkdownInline).join("<br>")+"</p>");paragraph=[];}};
 const closeList=()=>{if(list){out.push("</"+list+">");list=null;}};
 const flushQuote=()=>{if(quote.length){out.push("<blockquote>"+quote.map(x=>"<p>"+atlasMarkdownInline(x)+"</p>").join("")+"</blockquote>");quote=[];}};
 const cells=line=>{let s=line.trim();if(s.startsWith("|"))s=s.slice(1);if(s.endsWith("|"))s=s.slice(0,-1);return s.split(/(?<!\\)\|/).map(x=>x.trim().replace(/\\\|/g,"|"));};
 const isTableRule=line=>/^\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?$/.test(line.trim());
 const renderTable=(header,rows)=>{const heads=cells(header);out.push("<div class=\"atlas-table-wrap\"><table><thead><tr>"+heads.map(x=>"<th>"+atlasMarkdownInline(x)+"</th>").join("")+"</tr></thead><tbody>");for(const row of rows){const values=cells(row);out.push("<tr>"+heads.map((_,i)=>"<td>"+atlasMarkdownInline(values[i]||"")+"</td>").join("")+"</tr>");}out.push("</tbody></table></div>");};
 let inCode=false,code=[];
 const closeBlocks=()=>{flushP();closeList();flushQuote();};
 for(let i=0;i<lines.length;i++){
  const raw=lines[i],line=raw.trim();
  if(/^\s*(?:\x60{3}|~~~)/.test(raw)){
   if(!inCode){closeBlocks();inCode=true;code=[];}else{out.push("<pre><code>"+code.map(x=>x.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")).join("\n")+"</code></pre>");inCode=false;code=[];}continue;
  }
  if(inCode){code.push(raw);continue;}
  if(!line){flushP();closeList();flushQuote();continue;}
  if(i+1<lines.length&&line.includes("|")&&isTableRule(lines[i+1])){closeBlocks();const rows=[];i+=2;while(i<lines.length&&lines[i].trim()&&lines[i].includes("|")){rows.push(lines[i]);i++;}renderTable(raw,rows);i--;continue;}
  if(isTableRule(line)){closeBlocks();continue;}
  const heading=line.match(/^(#{1,6})\s+(.+)$/);if(heading){closeBlocks();const n=heading[1].length;out.push("<h"+n+">"+atlasMarkdownInline(heading[2])+"</h"+n+">");continue;}
  const bullet=line.match(/^[-*+]\s+(.+)$/),number=line.match(/^\d+[.)]\s+(.+)$/);
  if(bullet||number){flushP();flushQuote();const type=bullet?"ul":"ol";if(list!==type){closeList();list=type;out.push("<"+list+">");}out.push("<li>"+atlasMarkdownInline((bullet||number)[1])+"</li>");continue;}
  if(/^>\s?/.test(line)){flushP();closeList();quote.push(line.replace(/^>\s?/,""));continue;}else flushQuote();
  if(/^---+$/.test(line)||/^\*\s*\*\s*\*$/.test(line)){closeBlocks();out.push("<hr>");continue;}
  closeList();paragraph.push(line);
 }
 if(inCode)out.push("<pre><code>"+code.map(x=>x.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")).join("\n")+"</code></pre>");
 closeBlocks();return out.join("");
}

function addAtlasAiMessage(role,content,extra=""){const box=$("#atlasAiMessages");box.querySelector(".atlas-ai-welcome")?.remove();const node=document.createElement("div");node.className="atlas-ai-message "+role+(extra?" "+extra:"");if(role==="assistant"){node.classList.add("atlas-markdown");node.innerHTML=atlasMarkdownHtml(content);}else{node.textContent=content;}box.appendChild(node);box.scrollTop=box.scrollHeight;return node;}
async function sendAtlasAi(message){const prompt="Use the live examination web results and education-blog sources supplied with this search. Provide deeper analysis, distinguish confirmed details from uncertainty, and cite the supplied source URLs as clickable Markdown links. Never invent a source or claim a past paper is official unless the source verifies it. "+String(message||"").trim();if(!prompt)return;const send=$("#atlasAiSend"),input=$("#atlasAiInput");addAtlasAiMessage("user",prompt);input.value="";send.disabled=true;send.querySelector("span").textContent="Thinking";const loading=addAtlasAiMessage("assistant","ATLAS INTELLIGENCE is analysing your request…","loading");try{const response=await fetch("https://concord-ai-api.dvoltty.workers.dev/api/atlas/intelligence",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:prompt,searchQuery:currentQuery||$("#query").value.trim(),context:(window.__ATLAS_EXAM_SEARCH_CONTEXT__||lastSearchContext),history:atlasAiHistory})});const data=await response.json();if(!response.ok)throw Error(data.error||"ATLAS INTELLIGENCE could not complete this request.");loading.remove();addAtlasAiMessage("assistant",data.answer||"No answer was returned.");atlasAiHistory.push({role:"user",content:prompt},{role:"assistant",content:data.answer||""});if(atlasAiHistory.length>12)atlasAiHistory.splice(0,atlasAiHistory.length-12);}catch(error){loading.remove();addAtlasAiMessage("assistant",error.message+" Please try again in a moment.","error");}finally{send.disabled=false;send.querySelector("span").textContent="Send";input.focus();}}
$("#atlasAiForm")?.addEventListener("submit",e=>{e.preventDefault();sendAtlasAi($("#atlasAiInput").value);});
document.querySelectorAll("[data-ai-prompt]").forEach(btn=>btn.addEventListener("click",()=>sendAtlasAi(btn.dataset.aiPrompt)));

$("#comingClose")?.addEventListener("click",hideComingSoon);
$("#comingDone")?.addEventListener("click",hideComingSoon);
$("#comingOverlay")?.addEventListener("click",e=>{if(e.target.id==="comingOverlay")hideComingSoon();});

$("#menuToggle")?.addEventListener("click",()=>document.querySelector(".topbar")?.classList.toggle("nav-open"));
function clean(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function abstractText(inv){if(!inv)return "";const words=[];for(const [word,positions] of Object.entries(inv))for(const p of positions)words[p]=word;return words.filter(Boolean).join(" ");}
function kind(w){const t=(w.type||"").toLowerCase();if(t.includes("book"))return "book";if(t.includes("thesis")||t.includes("dissertation"))return "thesis";return "article";}
function renderItem(w){const title=clean(w.title||"Untitled scholarly work"),authors=(w.authorships||[]).slice(0,4).map(a=>a.author?.display_name).filter(Boolean).join(", ");const year=w.publication_year||"Year unavailable";const venue=w.primary_location?.source?.display_name||w.host_venue?.display_name||"Academic publication";const doi=w.doi;const oa=w.open_access?.oa_url;const landing=w.primary_location?.landing_page_url||doi||oa;const desc=clean(abstractText(w.abstract_inverted_index)).slice(0,460);const type=kind(w);const detailPayload=encodeURIComponent(JSON.stringify({title:w.title||"Untitled scholarly work",authors,venue,year,desc:abstractText(w.abstract_inverted_index)||"Abstract not available in this record.",landing:landing||"https://openalex.org/"+w.id?.split("/").pop(),doi,oa,type}));return `<article class="result-item"><h3><a href="${clean(landing||"https://openalex.org/"+w.id?.split("/").pop())}" target="_blank" rel="noopener">${title}</a><span class="tag">${type}</span></h3><div class="result-meta">${clean(authors||"Author details unavailable")} · ${clean(venue)} · ${year}</div><p>${desc||"Abstract not available in this record. Open the source to view publication details and access options."}</p><div class="result-actions">${oa?'<a href="'+clean(oa)+'" target="_blank" rel="noopener">Open access full text ↗</a>':""}${doi?'<a href="'+clean(doi)+'" target="_blank" rel="noopener">DOI ↗</a>':""}<a href="https://scholar.google.com/scholar?q=${encodeURIComponent(w.title||"")}" target="_blank" rel="noopener">Find on Google Scholar ↗</a><button type="button" class="result-details-btn" data-result-detail="${detailPayload}">Quick view ⊕</button></div></article>`;}
function showEmpty(title,desc){resultsList.innerHTML='<div class="empty-state"><div class="empty-symbol">⌕</div><h3>'+clean(title)+'</h3><p>'+clean(desc)+'</p></div>';}
async function search(reset=true){
 if(reset){cursor=0;lastCount=0;lastSearchContext=[];resultsList.innerHTML='<div class="result-skeleton"></div><div class="result-skeleton"></div><div class="result-skeleton"></div>';const recent=JSON.parse(localStorage.getItem("atlas_recent_searches")||"[]");localStorage.setItem("atlas_recent_searches",JSON.stringify([currentQuery,...recent.filter(x=>x!==currentQuery)].slice(0,7)));}
 const q=currentQuery;if(!q)return;if(window.__atlasHybridMode==="dima"||window.__atlasHybridMode==="web")return;
 $("#resultCaption").textContent='Searching scholarly works for “'+q+'”…';$("#loadMoreWrap").hidden=true;
 const exact=$("#exactPhrase")?.value.trim(),author=$("#authorFilter")?.value.trim(),fromYear=$("#fromYear")?.value.trim(),toYear=$("#toYear")?.value.trim(),sort=$("#atlasSort")?.value||"relevance_score:desc",openOnly=$("#openAccessOnly")?.checked;
 const queryParts=[exact?'"'+exact+'"':q].filter(Boolean);
 let authorId="";
 if(author){
  const authorResponse=await fetch("https://api.openalex.org/authors?search="+encodeURIComponent(author)+"&per-page=1");
  if(!authorResponse.ok){showEmpty("Author search unavailable","Could not resolve the author name right now. Please try again.");return;}
  const authorData=await authorResponse.json();authorId=authorData.results?.[0]?.id?.split("/").pop()||"";
  if(!authorId){showEmpty("No matching author found","Check the spelling or try a broader author name.");return;}
 }
 const filters=[];
 if(authorId)filters.push("authorships.author.id:"+authorId);
 if(currentFilter!=="all")filters.push("type:"+(currentFilter==="thesis"?"dissertation":currentFilter));
 if(fromYear&&/^\d{4}$/.test(fromYear))filters.push("from_publication_date:"+fromYear+"-01-01");
 if(toYear&&/^\d{4}$/.test(toYear))filters.push("to_publication_date:"+toYear+"-12-31");
 if(openOnly)filters.push("is_oa:true");
 const params=new URLSearchParams({search:queryParts.join(" "),sort,"per-page":"10",cursor:cursor||"*"});
 if(filters.length)params.set("filter",filters.join(","));
 const url="https://api.openalex.org/works?"+params.toString();
 try{
  const res=await fetch(url);if(!res.ok)throw new Error("Academic search service returned "+res.status);
  const data=await res.json();cursor=data.meta?.next_cursor;lastCount=data.meta?.count||0;
  const works=data.results||[];
  const context=works.slice(0,8).map(w=>({title:w.title||"Untitled",authors:(w.authorships||[]).slice(0,5).map(a=>a.author?.display_name).filter(Boolean).join(", "),year:w.publication_year||"",abstract:abstractText(w.abstract_inverted_index).slice(0,1600),url:w.primary_location?.landing_page_url||w.doi||w.open_access?.oa_url||""}));
  lastSearchContext=reset?context:lastSearchContext.concat(context).slice(0,8);
  if(reset&&works.length===0){showEmpty("No results found","Try a broader search term, adjust the filters or ask ATLAS INTELLIGENCE to explore the topic.");}
  else{if(reset)resultsList.innerHTML="";resultsList.insertAdjacentHTML("beforeend",works.map(renderItem).join(""));}if(reset&&window.__atlasHybridMode==="all"&&window.__atlasDirectory){const qLocal=q.toLowerCase();const matches=window.__atlasDirectory.filter(p=>(p[0]+" "+p[1]).toLowerCase().includes(qLocal));if(matches.length)resultsList.insertAdjacentHTML("beforeend",'<div class="hybrid-directory-heading"><b>Relevant DIMA platforms</b><span>Explore the DIMA ecosystem</span></div>'+matches.map(p=>'<article class="hybrid-local-result"><span class="hybrid-local-icon">'+p[3]+'</span><div><h3>'+p[0]+'</h3><p>'+p[1]+'</p><a href="'+p[2]+'" target="_blank" rel="noopener">Visit platform ↗</a></div></article>').join(""));}
  $("#resultCaption").textContent=lastCount.toLocaleString()+" scholarly records found for “"+q+"”. Results are provided by OpenAlex.";
  $("#loadMoreWrap").hidden=!cursor||works.length===0;
  const active=[];if(exact)active.push("Exact phrase");if(author)active.push("Author: "+author);if(fromYear||toYear)active.push((fromYear||"Any")+"–"+(toYear||"Present"));if(openOnly)active.push("Open access");if(sort!=="relevance_score:desc")active.push(sort==="publication_date:desc"?"Newest":"Most cited");
  if($("#activeSearchFilters"))$("#activeSearchFilters").textContent=active.length?active.join(" · "):"No additional filters";
  $("#atlasAiContext").textContent="Current topic: "+q+" · "+lastSearchContext.length+" relevant search records available to AI Mode.";
 }catch(e){if(reset)showEmpty("Search temporarily unavailable","The scholarly index could not be reached. Please try again shortly.");$("#resultCaption").textContent="Could not connect to the academic search service. "+e.message;}
}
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
["#fromYear","#toYear","#openAccessOnly","#atlasSort"].forEach(s=>$(s)?.addEventListener("change",()=>{if(currentQuery)search();}));
$("#loadMore").addEventListener("click",()=>search(false));
$("#advancedSearchToggle")?.addEventListener("click",()=>{const panel=$("#advancedSearchPanel"),open=panel.hidden;panel.hidden=!open;$("#advancedSearchToggle").setAttribute("aria-expanded",String(open));});
$("#advancedApply")?.addEventListener("click",()=>{if(currentQuery)search();else{$("#query").focus();$("#resultCaption").textContent="Enter a search topic, then apply your advanced filters.";}});
$("#advancedReset")?.addEventListener("click",()=>{$("#exactPhrase").value="";$("#authorFilter").value="";$("#fromYear").value="";$("#toYear").value="";$("#openAccessOnly").checked=false;$("#atlasSort").value="relevance_score:desc";if(currentQuery)search();});
document.addEventListener("keydown",e=>{if((e.key==="/"||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"))&&!["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();$("#query").focus();}if(e.key==="Escape")closeAtlasAi();});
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

/* ATLAS everyday tools: calculator, currency converter, unit and percentage tools. */
(()=>{
 const byId=id=>document.getElementById(id);
 const expr=byId("atlasCalcExpression"),out=byId("atlasCalcResult");
 if(expr&&out){
  let value="",justEvaluated=false;
  function solve(input){
   const tokens=input.match(/\d+\.?\d*|\.\d+|sin|cos|tan|sqrt|log|ln|abs|pi|e|\+|-|\*|\/|%|\^|\(|\)/g)||[];
   if(tokens.join("")!==input.replace(/\s/g,""))throw Error("Invalid expression");
   let i=0;const angle=localStorage.getItem("atlas_calc_angle")||"DEG";
   function factor(){
    const t=tokens[i++];
    if(t==="+")return factor();if(t==="-")return -factor();
    if(t==="("){const v=addition();if(tokens[i++]!==")")throw Error("Missing bracket");return v;}
    if(t==="pi")return Math.PI;if(t==="e")return Math.E;
    if(["sin","cos","tan","sqrt","log","ln","abs"].includes(t)){
     if(tokens[i++]!=="(")throw Error("Function needs parentheses");const x=addition();if(tokens[i++]!==")")throw Error("Missing bracket");
     const a=angle==="DEG"?x*Math.PI/180:x;
     if(t==="sin")return Math.sin(a);if(t==="cos")return Math.cos(a);if(t==="tan")return Math.tan(a);
     if(t==="sqrt"){if(x<0)throw Error("Square root needs a non-negative number");return Math.sqrt(x);}
     if(t==="log"){if(x<=0)throw Error("Logarithm needs a positive number");return Math.log10(x);}
     if(t==="ln"){if(x<=0)throw Error("Natural log needs a positive number");return Math.log(x);}return Math.abs(x);
    }
    if(t===undefined||!/^(?:\d+\.?\d*|\.\d+)$/.test(t))throw Error("Number expected");return Number(t);
   }
   function power(){let v=factor();if(tokens[i]==="^"){i++;v=Math.pow(v,power());}return v;}
   function multiply(){let v=power();while(["*","/","%"].includes(tokens[i])){const op=tokens[i++],b=power();if((op==="/"||op==="%")&&b===0)throw Error("Cannot divide by zero");v=op==="*"?v*b:op==="/"?v/b:v%b;}return v;}
   function addition(){let v=multiply();while(["+","-"].includes(tokens[i])){const op=tokens[i++],b=multiply();v=op==="+"?v+b:v-b;}return v;}
   const answer=addition();if(i!==tokens.length||!Number.isFinite(answer))throw Error("Invalid expression");return Number(answer.toPrecision(12));
  }
  const angleButton=byId("atlasAngleToggle");if(angleButton){const paintAngle=()=>{const a=localStorage.getItem("atlas_calc_angle")||"DEG";angleButton.textContent="Angle: "+(a==="DEG"?"Degrees":"Radians");};paintAngle();angleButton.addEventListener("click",()=>{localStorage.setItem("atlas_calc_angle",(localStorage.getItem("atlas_calc_angle")||"DEG")==="DEG"?"RAD":"DEG");paintAngle();if(value)paint();});}
  function paint(){expr.textContent=value||"Ready";try{out.textContent=value?solve(value).toLocaleString("en-US",{maximumFractionDigits:10}):"0";}catch{out.textContent=value?"…":"0";}}
  document.querySelectorAll("[data-tool-key]").forEach(b=>b.addEventListener("click",()=>{const k=b.dataset.toolKey;if(k==="clear"){value="";justEvaluated=false;}else if(k==="delete"){value=value.slice(0,-1);justEvaluated=false;}else if(k==="="){try{value=String(solve(value));justEvaluated=true;}catch{out.textContent="Check expression";return;}}else{if(justEvaluated&&!/[+\-*/%)]/.test(k))value="";justEvaluated=false;if(/[+\-*/%]/.test(k)&&/[+\-*/%]$/.test(value))value=value.slice(0,-1);if(k==="."&&!/\d*\.\d*$/.test(value.split(/[+\-*/%()]/).pop()))value+=".";else if(k!==".")value+=k;}paint();}));
  paint();
 }
 const unitSets={
  length:{mm:0.001,cm:0.01,m:1,km:1000,in:0.0254,ft:0.3048,yd:0.9144,mi:1609.344},
  mass:{mg:0.000001,g:0.001,kg:1,t:1000,oz:0.028349523125,lb:0.45359237},
  temperature:{C:1,F:1,K:1}
 };
 const unitLabels={mm:"Millimetres (mm)",cm:"Centimetres (cm)",m:"Metres (m)",km:"Kilometres (km)",in:"Inches (in)",ft:"Feet (ft)",yd:"Yards (yd)",mi:"Miles (mi)",mg:"Milligrams (mg)",g:"Grams (g)",kg:"Kilograms (kg)",t:"Metric tonnes (t)",oz:"Ounces (oz)",lb:"Pounds (lb)",C:"Celsius (°C)",F:"Fahrenheit (°F)",K:"Kelvin (K)"};
 const type=byId("atlasUnitType"),from=byId("atlasUnitFrom"),to=byId("atlasUnitTo"),unitValue=byId("atlasUnitValue"),unitOut=byId("atlasUnitResult");
 function fillUnits(){if(!type||!from||!to)return;const keys=Object.keys(unitSets[type.value]);const options=keys.map(k=>'<option value="'+k+'">'+unitLabels[k]+'</option>').join("");from.innerHTML=options;to.innerHTML=options;from.value=type.value==="length"?"m":type.value==="mass"?"kg":"C";to.value=type.value==="length"?"cm":type.value==="mass"?"g":"F";convertUnit();}
 function convertUnit(){if(!unitOut)return;const n=Number(unitValue.value),a=from.value,b=to.value;if(!Number.isFinite(n)){unitOut.textContent="Enter a valid value";return;}let v;if(type.value==="temperature"){const c=a==="C"?n:a==="F"?(n-32)*5/9:n-273.15;v=b==="C"?c:b==="F"?c*9/5+32:c+273.15;}else v=n*unitSets[type.value][a]/unitSets[type.value][b];unitOut.textContent=v.toLocaleString("en-US",{maximumFractionDigits:8})+" "+b;}
 if(type){type.addEventListener("change",fillUnits);[unitValue,from,to].forEach(el=>el.addEventListener("input",convertUnit));[from,to].forEach(el=>el.addEventListener("change",convertUnit));byId("atlasUnitSwap").addEventListener("click",()=>{const x=from.value;from.value=to.value;to.value=x;convertUnit();});fillUnits();}
 const pctRate=byId("atlasPercentRate"),pctAmount=byId("atlasPercentAmount"),pctResult=byId("atlasPercentResult"),pctNote=byId("atlasPercentNote");
 function percent(){if(!pctResult)return;const p=Number(pctRate.value),n=Number(pctAmount.value);if(!Number.isFinite(p)||!Number.isFinite(n)){pctResult.textContent="Enter valid values";return;}pctResult.textContent=(p*n/100).toLocaleString("en-US",{maximumFractionDigits:8});pctNote.textContent=p+"% of "+n.toLocaleString("en-US");}
 [pctRate,pctAmount].forEach(el=>el?.addEventListener("input",percent));percent();
 const amount=byId("atlasCurrencyAmount"),base=byId("atlasCurrencyFrom"),quote=byId("atlasCurrencyTo"),currencyResult=byId("atlasCurrencyResult"),currencyRate=byId("atlasCurrencyRate"),convertBtn=byId("atlasCurrencyConvert");
 const rateCache=new Map();
 async function ratesFor(code){if(rateCache.has(code))return rateCache.get(code);let data;try{const res=await fetch("https://api.exchangerate.fun/latest?base="+encodeURIComponent(code));if(!res.ok)throw Error("rate source unavailable");data=await res.json();if(!data.rates)throw Error("invalid rate response");}catch(first){const res=await fetch("https://open.er-api.com/v6/latest/"+encodeURIComponent(code));if(!res.ok)throw first;data=await res.json();data.rates=data.rates||data.conversion_rates;if(!data.rates)throw first;}rateCache.set(code,data);return data;}
 async function convertCurrency(){const n=Number(amount.value),a=base.value,b=quote.value;if(!Number.isFinite(n)||n<0){currencyResult.textContent="Enter a valid amount";return;}convertBtn.disabled=true;currencyResult.textContent="Loading rate…";currencyRate.textContent="Connecting to reference-rate provider.";try{const data=await ratesFor(a),rate=Number(data.rates[b]);if(!Number.isFinite(rate))throw Error("This currency pair is not currently supported.");currencyResult.textContent=(n*rate).toLocaleString("en-US",{maximumFractionDigits:4})+" "+b;currencyRate.textContent="1 "+a+" = "+rate.toLocaleString("en-US",{maximumFractionDigits:6})+" "+b+" · "+(data.date||data.time_last_update_utc||"latest available rate");}catch(e){currencyResult.textContent="Rate unavailable";currencyRate.textContent=e.message+" Please try again later.";}finally{convertBtn.disabled=false;}}
 convertBtn?.addEventListener("click",convertCurrency);byId("atlasCurrencySwap")?.addEventListener("click",()=>{const x=base.value;base.value=quote.value;quote.value=x;convertCurrency();});amount?.addEventListener("keydown",e=>{if(e.key==="Enter")convertCurrency();});
})();

/* ATLAS dashboard controls */
$("#atlasDashboardOpen")?.addEventListener("click",()=>{const panel=$("#atlasDashboard");if(panel){panel.hidden=false;panel.scrollIntoView({behavior:"smooth",block:"start"});}});

/* Independent DIMA Network toggle */
(()=>{
 const toggle=$("#dimaNetworkToggle"),panel=$("#dimaNetworkPanel");if(!toggle||!panel)return;
 const setOpen=open=>{panel.hidden=!open;toggle.setAttribute("aria-expanded",String(open));};
 toggle.addEventListener("click",()=>setOpen(panel.hidden));
 $("#dimaNetworkNav")?.addEventListener("click",e=>{e.preventDefault();setOpen(true);});
 $("#dimaNetworkClose")?.addEventListener("click",()=>setOpen(false));
 document.addEventListener("click",e=>{if(!panel.hidden&&!panel.contains(e.target)&&!toggle.contains(e.target))setOpen(false);});
 document.addEventListener("keydown",e=>{if(e.key==="Escape")setOpen(false);});
})();
/* ATLAS HYBRID SEARCH MODES */
(()=>{
 let mode="all";
 const tabs=[...document.querySelectorAll("[data-search-mode]")];
 const note=document.getElementById("hybridSearchNote");
 const platforms=window.__atlasDirectory=[
 ["DE’ Immaculate Model Academy","School admissions, JAMB, WAEC, NECO, Post-UTME and learning.","https://dvoltty.github.io/-DE-Immaculate-Model-Academy/","ACADEMY"],
 ["DIMA CAMPUS","Student community, V-Library, campus networking and entrepreneurship.","https://dvoltty.github.io/DIMA-CAMPUS-/","CAMPUS"],
 ["RIPPLE by DIMA","Creative media, graphics, branding and digital promotion.","https://dvoltty.github.io/ripple-by-dima/","RIPPLE"],
 ["CONCORD AI","AI learning assistant, explanations, study support and language learning.","https://dvoltty.github.io/concord-ai-by-dima/","AI"],
 ["DIMA REGISTER","Online CBT, assessments and exam practice.","https://dvoltty.github.io/dima-register/","CBT"],
 ["DIMA GROOM","Virtual classrooms, online lessons and digital study rooms.","https://dvoltty.github.io/dima-groom/","GROOM"],
 ["ATLAS","Academic discovery, research search, AI Mode and learning tools.","https://dvoltty.github.io/Atlas/","ATLAS"],
 ["DIMA ONE","Shared DIMA identity and authentication.","https://dvoltty.github.io/dimaone/","ONE"],
 ["DIMA PAY","DIMA payment experience and merchant checkout.","https://dvoltty.github.io/dimapay/","PAY"],
 ["DIMA TREES","Central directory for the DIMA ecosystem.","https://dvoltty.github.io/dimatr.ee/","TREES"],
 ["DIMA MAIL (Preview)","Preview of the planned DIMA email workspace.","https://dvoltty.github.io/dimamail/","MAIL"]
 ];
 tabs.forEach(tab=>tab.addEventListener("click",()=>{
  mode=tab.dataset.searchMode;window.__atlasHybridMode=mode;
  tabs.forEach(t=>t.classList.toggle("active",t===tab));
  if(note)note.textContent=mode==="academic"?"Search scholarly articles, books, dissertations and authors.":mode==="dima"?"Search across DIMA platforms, services and learning destinations.":mode==="web"?"Continue your query on Google Web Search in a new tab.":"Search scholarly literature and discover relevant DIMA platforms. Choose Web search to continue on Google.";
 }));
 const form=document.getElementById("searchForm");
 if(!form)return;
 form.addEventListener("submit",e=>{
  if(mode==="web"){
   e.preventDefault();
   const q=document.getElementById("query").value.trim();
   if(q)window.open("https://www.google.com/search?q="+encodeURIComponent(q),"_blank","noopener");
  }
  if(mode==="dima"){
   e.preventDefault();
   const q=document.getElementById("query").value.trim().toLowerCase();
   const box=document.getElementById("resultsList");
   if(!q||!box)return;
   const matches=platforms.filter(p=>(p[0]+" "+p[1]).toLowerCase().includes(q));
   box.innerHTML=matches.length?matches.map(p=>'<article class="hybrid-local-result"><span class="hybrid-local-icon">'+p[3]+'</span><div><h3>'+p[0]+'</h3><p>'+p[1]+'</p><a href="'+p[2]+'" target="_blank" rel="noopener">Visit platform ↗</a></div></article>').join(""):'<div class="empty-state"><h3>No DIMA platform matched</h3><p>Try a platform name or a service such as learning, AI, campus or payments.</p></div>';
   const cap=document.getElementById("resultCaption");if(cap)cap.textContent=matches.length+" DIMA platform matches for “"+q+"”.";
   document.getElementById("results")?.scrollIntoView({behavior:"smooth",block:"start"});
  }
 });
})();


/* ATLAS workspace controls: themes, responsive rail, voice, search destinations and calendar. */
(()=>{
 const themes=["royal","black","midnight","light","whiteblue","system"],select=document.getElementById("atlasTheme");
 function applyTheme(value){const chosen=themes.includes(value)?value:"royal";if(chosen==="system"){const dark=matchMedia("(prefers-color-scheme: dark)").matches;document.body.dataset.theme=dark?"royal":"light";}else document.body.dataset.theme=chosen;if(select)select.value=chosen;localStorage.setItem("atlas_theme",chosen);}
 applyTheme(localStorage.getItem("atlas_theme")||"royal");select?.addEventListener("change",()=>applyTheme(select.value));
 matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",()=>{if(localStorage.getItem("atlas_theme")==="system")applyTheme("system");});
  const rail=document.getElementById("atlasRail"),collapse=document.getElementById("railCollapse"),scrim=document.getElementById("railScrim");
  const desktopQuery=matchMedia("(min-width: 1280px)");
  const setExpanded=expanded=>{
   document.body.classList.toggle("rail-expanded",!!expanded);
   if(collapse){collapse.setAttribute("aria-expanded",String(!!expanded));collapse.setAttribute("aria-label",expanded?"Collapse sidebar":"Expand sidebar");collapse.title=expanded?"Collapse sidebar":"Expand sidebar";collapse.querySelector(".rail-collapse-icon").textContent=expanded?"‹":"›";}
   try{localStorage.setItem("atlas_sidebar_expanded",expanded?"1":"0");}catch{}
  };
  let savedExpanded=false;try{savedExpanded=localStorage.getItem("atlas_sidebar_expanded")==="1";}catch{}
  setExpanded(savedExpanded);
  const openRail=()=>{
   if(!rail)return;
   document.body.dataset.railPreviousOverflow=document.body.style.overflow||"";
   document.body.classList.add("rail-open");document.body.style.overflow="hidden";
   rail.setAttribute("aria-hidden","false");
   collapse?.setAttribute("aria-label","Close navigation");collapse?.setAttribute("title","Close navigation");
   const glyph=collapse?.querySelector(".rail-collapse-icon");if(glyph)glyph.textContent="×";
   document.getElementById("mobileRailOpen")?.setAttribute("aria-expanded","true");
   setTimeout(()=>collapse?.focus(),30);
  };
  const closeRail=restoreFocus=>{
   if(!document.body.classList.contains("rail-open"))return;
   document.body.classList.remove("rail-open");document.body.style.overflow=document.body.dataset.railPreviousOverflow||"";
   rail?.setAttribute("aria-hidden",desktopQuery.matches?"false":"true");
   document.getElementById("mobileRailOpen")?.setAttribute("aria-expanded","false");
   if(restoreFocus)document.getElementById("mobileRailOpen")?.focus();
   if(collapse){collapse.setAttribute("aria-label",document.body.classList.contains("rail-expanded")?"Collapse sidebar":"Expand sidebar");collapse.title=collapse.getAttribute("aria-label");const glyph=collapse.querySelector(".rail-collapse-icon");if(glyph)glyph.textContent=document.body.classList.contains("rail-expanded")?"‹":"›";}
  };
  collapse?.addEventListener("click",()=>{if(!desktopQuery.matches){closeRail(true);return;}setExpanded(!document.body.classList.contains("rail-expanded"));});
  document.getElementById("mobileRailOpen")?.addEventListener("click",openRail);
  scrim?.addEventListener("click",()=>closeRail(true));
  rail?.querySelectorAll("a,button").forEach(item=>{
   item.addEventListener("click",()=>{
    if(!desktopQuery.matches)closeRail(false);
    if(item.matches("[data-rail-link]")){rail.querySelectorAll("[data-rail-link]").forEach(x=>{x.classList.remove("active");x.removeAttribute("aria-current");});item.classList.add("active");item.setAttribute("aria-current","page");}
   });
   const tooltip=()=>{const r=item.getBoundingClientRect();item.style.setProperty("--rail-tooltip-top",Math.round(r.top+r.height/2)+"px");};
   item.addEventListener("pointerenter",tooltip);item.addEventListener("focus",tooltip);
  });
  document.querySelector("[data-atlas-logout]")?.addEventListener("click",()=>document.getElementById("atlasLogout")?.click());
  const signout=document.querySelector("[data-atlas-logout]"),dashboardLink=document.querySelector("[data-atlas-dashboard]"),userMenu=document.getElementById("atlasUserMenu");
  const syncAccountLinks=()=>{const signedIn=!!userMenu&&!userMenu.hidden;if(signout)signout.hidden=!signedIn;if(dashboardLink)dashboardLink.hidden=false;};
  syncAccountLinks();if(userMenu&&window.MutationObserver)new MutationObserver(syncAccountLinks).observe(userMenu,{attributes:true,attributeFilter:["hidden"]});
  document.addEventListener("keydown",event=>{
   if(event.key==="Escape"&&document.body.classList.contains("rail-open"))closeRail(true);
   if(event.key==="Tab"&&document.body.classList.contains("rail-open")&&rail){
    const focusable=[...rail.querySelectorAll('a[href],button:not([hidden])')].filter(x=>x.offsetParent!==null);
    if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
   }
  });
  const syncViewport=()=>{const mobileButton=document.getElementById("mobileRailOpen");if(desktopQuery.matches){document.body.classList.remove("rail-open");document.body.style.overflow=document.body.dataset.railPreviousOverflow||"";rail?.setAttribute("aria-hidden","false");mobileButton?.setAttribute("aria-expanded","false");let pref=false;try{pref=localStorage.getItem("atlas_sidebar_expanded")==="1";}catch{}setExpanded(pref);}else{document.body.classList.remove("rail-expanded");rail?.setAttribute("aria-hidden",document.body.classList.contains("rail-open")?"false":"true");mobileButton?.setAttribute("aria-expanded",String(document.body.classList.contains("rail-open")));}};
  desktopQuery.addEventListener?.("change",syncViewport);syncViewport();
  document.getElementById("railThemeFocus")?.addEventListener("click",()=>{select?.focus();select?.click();});
// Voice input uses the browser speech-recognition capability when available.
 document.getElementById("atlasVoiceSearch")?.addEventListener("click",()=>{
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Speech){alert("Voice search is not supported in this browser. Try the latest Chrome or Edge.");return;}
  const recognition=new Speech();recognition.lang=navigator.language||"en-US";recognition.interimResults=false;
  const btn=document.getElementById("atlasVoiceSearch");btn.textContent="Listening…";btn.disabled=true;
  recognition.onresult=e=>{document.getElementById("query").value=e.results[0][0].transcript;document.getElementById("searchForm").requestSubmit();};
  recognition.onerror=()=>alert("Voice search could not hear you. Please try again.");recognition.onend=()=>{btn.textContent="🎙";btn.disabled=false;};recognition.start();
 });
 // External search verticals are clearly opened as provider destinations; no false claim of an ATLAS index.
 const form=document.getElementById("searchForm"),query=document.getElementById("query");
 form?.addEventListener("submit",e=>{
  const mode=window.__atlasHybridMode||"all";const q=query.value.trim();if(!q)return;
  const routes={web:"https://www.google.com/search?q=",images:"https://www.google.com/search?tbm=isch&q=",videos:"https://www.youtube.com/results?search_query=",news:"https://news.google.com/search?q=",books:"https://books.google.com/books?q="};
  if(routes[mode]){e.preventDefault();e.stopImmediatePropagation();window.open(routes[mode]+encodeURIComponent(q),"_blank","noopener,noreferrer");}
 },true);
 // Recent search chips are local to this browser.
 const refreshRecent=()=>{const wrap=document.getElementById("atlasRecentStrip"),list=document.getElementById("atlasRecentItems");if(!wrap||!list)return;let items=[];try{items=JSON.parse(localStorage.getItem("atlas_recent_searches")||"[]");}catch{}wrap.hidden=!items.length;list.innerHTML=items.slice(0,5).map(q=>'<button type="button" data-atlas-recent="'+encodeURIComponent(q)+'">'+q.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))+'</button>').join("");list.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{query.value=decodeURIComponent(b.dataset.atlasRecent);form.requestSubmit();}));};
 refreshRecent();document.querySelectorAll("[data-query]").forEach(b=>b.addEventListener("click",()=>setTimeout(refreshRecent,400)));
 document.getElementById("clearAtlasRecent")?.addEventListener("click",()=>{localStorage.removeItem("atlas_recent_searches");refreshRecent();});
 // Calendar events are persisted locally. They are not synced to DIMA ONE or another device.
 const overlay=document.getElementById("atlasCalendarOverlay"),list=document.getElementById("atlasEventList"),eventForm=document.getElementById("atlasEventForm");
 let events=[];try{events=JSON.parse(localStorage.getItem("atlas_calendar_events")||"[]");if(!Array.isArray(events))events=[];}catch{events=[];}
 const save=()=>localStorage.setItem("atlas_calendar_events",JSON.stringify(events));
 const render=()=>{events.sort((a,b)=>(a.date+" "+(a.time||"")).localeCompare(b.date+" "+(b.time||"")));document.getElementById("atlasEventCount").textContent=events.length+" event"+(events.length===1?"":"s");list.innerHTML=events.length?events.map(ev=>'<article class="calendar-event"><div><b>'+esc(ev.title)+'</b><small>'+esc(ev.date)+(ev.time?" · "+esc(ev.time):"")+(ev.description?" · "+esc(ev.description):"")+'</small></div><button type="button" data-remove-event="'+ev.id+'" aria-label="Delete '+esc(ev.title)+'">Delete</button></article>').join(""):'<div class="calendar-empty">No events yet. Add a study session, deadline or reminder above.</div>';list.querySelectorAll("[data-remove-event]").forEach(b=>b.addEventListener("click",()=>{events=events.filter(x=>x.id!==b.dataset.removeEvent);save();render();}));};
 const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const open=()=>{overlay.classList.add("is-open");overlay.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";render();};
 const close=()=>{overlay.classList.remove("is-open");overlay.setAttribute("aria-hidden","true");document.body.style.overflow="";};
 document.getElementById("calendarOpen")?.addEventListener("click",open);document.getElementById("calendarClose")?.addEventListener("click",close);overlay?.addEventListener("click",e=>{if(e.target===overlay)close();});document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});
 const date=document.getElementById("atlasEventDate");if(date)date.value=new Date().toISOString().slice(0,10);
 eventForm?.addEventListener("submit",e=>{e.preventDefault();const title=document.getElementById("atlasEventTitle").value.trim(),day=date.value;if(!title||!day)return;events.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),title,date:day,time:document.getElementById("atlasEventTime").value,description:document.getElementById("atlasEventDescription").value.trim()});save();eventForm.reset();date.value=new Date().toISOString().slice(0,10);render();});
})();
