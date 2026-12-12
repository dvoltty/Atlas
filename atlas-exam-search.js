/* ATLAS worldwide search keeps the Academy question bank supplementary. */
(()=>{
 "use strict";
 const form=document.getElementById("searchForm");
 const query=document.getElementById("query");
 if(!form||!query)return;
 let bank=[];
 const clean=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function readAcademyLocalExams(){try{const exams=JSON.parse(localStorage.getItem("dima_custom_exams")||"[]");return exams.flatMap(ex=>(Array.isArray(ex.questions)?ex.questions:[]).map((q,i)=>({id:String(ex.id||"academy")+"-"+i,exam:q.exam||ex.examType||"Academy",year:q.year||2026,subject:q.subject||ex.subject||"General",question:q.q||q.question||"",options:Array.isArray(q.opts)?q.opts:(Array.isArray(q.options)?q.options:[]),answer:Number.isInteger(q.ans)?q.ans:Number.isInteger(q.answer)?q.answer:0,explanation:q.exp||q.explanation||"No explanation was supplied.",source:"Academy tutor exam: "+(ex.title||"Untitled")+" · "+(ex.source||"Academy submission")})).filter(q=>q.question&&q.options.length>=2&&q.answer>=0&&q.answer<q.options.length));}catch{return[];}}
 function addQuestionContext(term){const matches=bank.filter(item=>[item.exam,item.year,item.subject,item.question,item.options.join(" ")].join(" ").toLowerCase().includes(term.toLowerCase())).slice(0,8);const local=readAcademyLocalExams().filter(item=>[item.exam,item.year,item.subject,item.question,item.options.join(" ")].join(" ").toLowerCase().includes(term.toLowerCase())).slice(0,4);const items=[...matches,...local].map(item=>({title:item.exam+" "+item.year+" · "+item.subject,authors:item.source||"Academy question bank",year:String(item.year),abstract:"Question: "+item.question+" | Options: "+item.options.join("; ")+" | Correct answer: "+item.options[item.answer]+" | Explanation: "+item.explanation,url:"https://dvoltty.github.io/-DE-Immaculate-Model-Academy/"}));window.__ATLAS_EXAM_SEARCH_CONTEXT__=items;}
 fetch("exam-index.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("Exam index unavailable");return r.json();}).then(data=>{bank=Array.isArray(data.questions)?data.questions:[];}).catch(()=>{bank=[];});
 form.addEventListener("submit",e=>{e.preventDefault();e.stopImmediatePropagation();const term=query.value.trim();if(!term)return;addQuestionContext(term);window.__ATLAS_LIVE_SEARCH__?.(term);document.querySelector("#results")?.scrollIntoView({behavior:"smooth",block:"start"});},true);
 document.addEventListener("click",e=>{const trigger=e.target.closest("[data-query],[data-exam-query]");if(!trigger)return;const term=trigger.dataset.query||trigger.dataset.examQuery;if(term)addQuestionContext(term);},false);
 window.__ATLAS_EXAM_SEARCH__={get questionCount(){return bank.length;}};
})();