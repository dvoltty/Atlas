/* ATLAS Exam Search — restricted to the DE’ Immaculate Model Academy examination catalogue. */
(()=>{
 "use strict";
 const form=document.getElementById("searchForm"),query=document.getElementById("query"),list=document.getElementById("resultsList");
 if(!form||!query||!list)return;
 let bank=[],activeExam="all",activeSubject="all",activeYear="all",searchTerm="";
 const clean=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const $=id=>document.getElementById(id);
 const caption=$("resultCaption"),loadMore=$("loadMoreWrap");
 const categories=["DE’ Immaculate Academy","JAMB","WAEC","NECO","Post-UTME"]; function readAcademyLocalExams(){try{const exams=JSON.parse(localStorage.getItem("dima_custom_exams")||"[]");return exams.flatMap(ex=>(Array.isArray(ex.questions)?ex.questions:[]).map((q,i)=>({id:String(ex.id||"academy")+"-"+i,exam:q.exam||ex.examType||"Academy",year:q.year||2026,subject:q.subject||ex.subject||"General",question:q.q||q.question||"",options:Array.isArray(q.opts)?q.opts:(Array.isArray(q.options)?q.options:[]),answer:Number.isInteger(q.ans)?q.ans:Number.isInteger(q.answer)?q.answer:0,explanation:q.exp||q.explanation||"No explanation was supplied.",source:"Academy tutor exam: "+(ex.title||"Untitled")+" · "+(ex.source||"Academy submission"),status:"academy"})).filter(q=>q.question&&q.options.length>=2&&q.answer>=0&&q.answer<q.options.length));}catch{return[];}}
 function controls(){
  const host=document.createElement("div");host.className="atlas-exam-filters";host.innerHTML='<label>Examination<select id="atlasExamType"><option value="all">All examinations</option><option value="academy">Academy examinations</option><option value="JAMB">JAMB</option><option value="WAEC">WAEC</option><option value="NECO">NECO</option><option value="Post-UTME">Post-UTME</option></select></label><label>Subject<select id="atlasExamSubject"><option value="all">All subjects</option></select></label><label>Year<select id="atlasExamYear"><option value="all">All years</option></select></label><span class="atlas-exam-scope">Live exam search</span>';
  document.querySelector(".hybrid-search-tabs")?.replaceWith(host);
  const legacy=document.querySelector(".hybrid-search-note");if(legacy)legacy.textContent="Search examination papers, past questions, study guides and education articles from across the web.";
  const trends=document.querySelector(".atlas-trending");if(trends)trends.innerHTML='<span>POPULAR EXAM SEARCHES</span>'+["JAMB Mathematics","Use of English","WAEC Biology","NECO Chemistry","Post-UTME"].map(x=>'<button type="button" data-exam-query="'+clean(x)+'">'+clean(x)+'</button>').join("");
  const opts=document.querySelector(".search-options");if(opts)opts.innerHTML='<span>Search by:</span>'+["subject","exam year","question topic","exact question"].map(x=>'<span class="atlas-search-hint">'+x+'</span>').join("")+'<button type="button" class="advanced-open" id="advancedSearchToggle" aria-expanded="false">Advanced filters ⚙</button>';
  const advanced=$("advancedSearchPanel");if(advanced){advanced.innerHTML='<div class="advanced-panel-head"><b>Examination filters</b><span>Refine the Academy examination catalogue.</span></div><p>Choose an examination, subject and year above the results. Only indexed question records will be shown.</p>';advanced.hidden=true;}
  const quick=document.querySelector(".quick-grid");if(quick)quick.innerHTML='<a class="quick-card blue" href="#results" data-exam-query="JAMB"><span class="quick-icon">⌕</span><span><b>JAMB past questions</b><small>Search indexed JAMB practice material</small></span><i>↗</i></a><a class="quick-card lilac" href="#results" data-exam-query="WAEC"><span class="quick-icon">▤</span><span><b>WAEC</b><small>Search WAEC examination resources</small></span><i>↗</i></a><a class="quick-card amber" href="#results" data-exam-query="NECO"><span class="quick-icon">▣</span><span><b>NECO</b><small>Search NECO examination resources</small></span><i>↗</i></a><a class="quick-card green" href="#results" data-exam-query="Post-UTME"><span class="quick-icon">✧</span><span><b>Post-UTME</b><small>Search admission screening questions</small></span><i>↗</i></a>';
  const results=document.querySelector("#results .section-heading");if(results){results.querySelector(".eyebrow").textContent="EXAMINATION SEARCH";results.querySelector("h2").textContent="Examination results";const link=results.querySelector("a");if(link)link.remove();}
  const filter=document.querySelector(".filter-row");if(filter)filter.hidden=true;
  const promo=document.querySelector(".ai-mode-promo");if(promo){const p=promo.querySelector("p");if(p)p.textContent="Ask ATLAS INTELLIGENCE to explain a question, teach a topic or walk through a solution from the examination results."; }
  document.querySelectorAll("[data-exam-query]").forEach(btn=>btn.addEventListener("click",()=>{query.value=btn.dataset.examQuery;form.requestSubmit();}));
  $("atlasExamType")?.addEventListener("change",e=>{activeExam=e.target.value;runSearch();});
  $("atlasExamSubject")?.addEventListener("change",e=>{activeSubject=e.target.value;runSearch();});
  $("atlasExamYear")?.addEventListener("change",e=>{activeYear=e.target.value;runSearch();});
  $("advancedSearchToggle")?.addEventListener("click",()=>{const panel=$("advancedSearchPanel");panel.hidden=!panel.hidden;$("advancedSearchToggle").setAttribute("aria-expanded",String(!panel.hidden));});
  list.addEventListener("click",e=>{const b=e.target.closest("[data-reveal-answer]");if(!b)return;const card=b.closest(".atlas-question-card");const answer=card?.querySelector(".atlas-answer");if(answer){answer.hidden=!answer.hidden;b.textContent=answer.hidden?"Show answer & explanation":"Hide answer";}});
 }
 function fillFilters(){
  const subjects=[...new Set(bank.map(q=>q.subject))].sort();
  const years=[...new Set(bank.map(q=>String(q.year)))].sort((a,b)=>Number(b)-Number(a));
  $("atlasExamSubject").innerHTML='<option value="all">All subjects</option>'+subjects.map(x=>'<option value="'+clean(x)+'">'+clean(x)+'</option>').join("");
  $("atlasExamYear").innerHTML='<option value="all">All years</option>'+years.map(x=>'<option value="'+x+'">'+x+'</option>').join("");
 }
 function render(q){
  const matched=bank.filter(item=>{
   const hay=[item.exam,item.year,item.subject,item.question,item.options.join(" "),item.source].join(" ").toLowerCase();
   const tokens=q.toLowerCase().split(/\s+/).filter(Boolean);
   const queryMatch=!tokens.length||tokens.every(t=>hay.includes(t));
   const examMatch=activeExam==="all"||(activeExam==="academy"&&item.status==="academy")||item.exam===activeExam;
   return queryMatch&&examMatch&&(activeSubject==="all"||item.subject===activeSubject)&&(activeYear==="all"||String(item.year)===activeYear);
  });
  window.__ATLAS_EXAM_SEARCH_CONTEXT__=matched.slice(0,12).map(item=>({title:item.exam+" "+item.year+" · "+item.subject,authors:item.source,year:String(item.year),abstract:"Question: "+item.question+" | Options: "+item.options.join("; ")+" | Correct answer: "+item.options[item.answer]+" | Explanation: "+item.explanation,url:"https://dvoltty.github.io/-DE-Immaculate-Model-Academy/"}));
  if(caption)caption.textContent=matched.length+" indexed question"+(matched.length===1?"":"s")+" found. Search includes indexed questions and live examination web results.";
  if(!matched.length){list.innerHTML='<div class="empty-state"><div class="empty-symbol">⌕</div><h3>No indexed questions found</h3><p>Try another subject, year or exam name. Some WAEC, NECO and Post-UTME collections are not yet present in the searchable catalogue. No outside web results are included.</p><a href="https://dvoltty.github.io/-DE-Immaculate-Model-Academy/" target="_blank" rel="noopener">Open DE’ Immaculate Model Academy ↗</a></div>';return;}
  list.innerHTML=matched.map((item,i)=>'<article class="atlas-question-card"><div class="atlas-question-top"><span class="atlas-question-number">QUESTION '+(i+1)+'</span><span class="atlas-question-tag">'+clean(item.exam)+' · '+clean(item.year)+'</span></div><div class="atlas-question-meta">'+clean(item.subject)+' <span>·</span> '+clean(item.source)+'</div><h3>'+clean(item.question)+'</h3><ol class="atlas-question-options" type="A">'+item.options.map((option,index)=>'<li>'+clean(option)+'</li>').join("")+'</ol><button type="button" class="atlas-answer-toggle" data-reveal-answer>Show answer &amp; explanation</button><div class="atlas-answer" hidden><b>Correct answer: '+String.fromCharCode(65+item.answer)+' — '+clean(item.options[item.answer])+'</b><p>'+clean(item.explanation)+'</p></div><div class="atlas-question-foot"><span>'+(item.status==="academy"?"Academy tutor-submitted exam":"Academy practice sample · not verified as an official past paper")+'</span><a href="https://dvoltty.github.io/-DE-Immaculate-Model-Academy/" target="_blank" rel="noopener">Academy ↗</a></div></article>').join("");
 }
 function runSearch(){
  searchTerm=query.value.trim();if(!searchTerm&&activeExam==="all"&&activeSubject==="all"&&activeYear==="all"){list.innerHTML='<div class="empty-state"><div class="empty-symbol">⌕</div><h3>Search Academy examinations</h3><p>Enter a question, subject, topic, exam or year to search the indexed examination bank.</p></div>';if(caption)caption.textContent="Search results from exam resources and education websites.";return;}
  if(loadMore)loadMore.hidden=true;render(searchTerm);
  try{const recent=JSON.parse(localStorage.getItem("atlas_recent_searches")||"[]");localStorage.setItem("atlas_recent_searches",JSON.stringify([searchTerm,...recent.filter(x=>x!==searchTerm)].filter(Boolean).slice(0,7)));}catch{}
  window.__ATLAS_LIVE_SEARCH__?.(searchTerm);
document.querySelector("#results")?.scrollIntoView({behavior:"smooth",block:"start"});
 }
 form.addEventListener("submit",e=>{e.preventDefault();e.stopImmediatePropagation();runSearch();},true);
 document.addEventListener("click",e=>{const b=e.target.closest("[data-query]");if(b){e.preventDefault();e.stopImmediatePropagation();query.value=b.dataset.query;runSearch();}},true);
 controls();
 fetch("exam-index.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("Exam index could not be loaded");return r.json();}).then(data=>{bank=(Array.isArray(data.questions)?data.questions:[]).concat(readAcademyLocalExams());fillFilters();if(caption)caption.textContent=bank.length+" question records loaded, including "+readAcademyLocalExams().length+" Academy tutor questions stored in this browser. Sample records are labelled clearly.";}).catch(()=>{if(caption)caption.textContent="The examination index could not be loaded. Refresh the page or contact the Academy administrator.";list.innerHTML='<div class="empty-state"><h3>Examination index unavailable</h3><p>Please refresh ATLAS and try again.</p></div>';});
 window.__ATLAS_EXAM_SEARCH__={search:runSearch,get questionCount(){return bank.length;}};
})();
