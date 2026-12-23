/* Browser-local developer history: intentionally no customer-wide tracking or login. */
const HISTORY_KEY="arena.retrieval.history.v1";
function todayHistory(){
 const day=riyadhNow().date, saved=readLocal(HISTORY_KEY,[]);
 return Array.isArray(saved)?saved.filter(x=>x.day===day).slice(-10):[];
}
function recordHistory(question,result,lang,retrieval){
 const rows=todayHistory();
 rows.push({day:riyadhNow().date,time:new Date().toISOString(),question,answer:result.reply,lang,retrieval});
 saveLocal(HISTORY_KEY,rows.slice(-10));
}
const hText=(en,ar)=>siteLang==="ar"?ar:en;
function make(tag,text,className){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el}
function putChips(parent,refs){if(!refs.length){parent.append(make("span","—"));return}refs.forEach(ref=>parent.append(make("span",ref,"ref-chip")))}
function lineWithRefs(label,refs){const p=make("p");p.append(make("strong",label+" "));putChips(p,refs);return p;}
function renderHistory(){
 const data=todayHistory().slice().reverse(),wrap=$("historyEntries");wrap.replaceChildren();
 wrap.append(make("p",hText("Today: "+data.length+" / 10 questions","اليوم: "+data.length+" / ١٠ أسئلة"),"history-summary"));
 if(!data.length){wrap.append(make("p",hText("No questions yet. Ask the assistant a question to see the retrieval trace here.","لا توجد أسئلة بعد. اسألي المساعد لعرض الاسترجاع هنا.")));return}
 for(const entry of data){
   const r=entry.retrieval,details=make("details",undefined,"history-entry");
   const time=new Intl.DateTimeFormat(siteLang==="ar"?"ar-SA":"en-US",{timeZone:"Asia/Riyadh",hour:"numeric",minute:"2-digit"}).format(new Date(entry.time));
   const summary=make("summary");summary.append(make("span",time+" · "+(entry.lang==="ar"?"AR":"EN"),"history-meta"),make("div",entry.question));details.append(summary);
   details.append(lineWithRefs(hText("Retrieved (Hybrid, top 5):","المراجع المسترجعة (Hybrid، أفضل ٥):"),r.retrieved.map(x=>x.ref)));
   details.append(lineWithRefs(hText("Used by answer:","المراجع التي استندت لها الإجابة:"),r.used));
   if(r.lookups.length)details.append(lineWithRefs(hText("Additional source lookup:","جلب مرجع إضافي:"),r.lookups));
   const decision=r.checks.length?(r.checks.every(x=>x.passed)?hText("Passed: references exist, were supplied and are in force.","ناجح: المراجع موجودة ومتاحة وسارية."):hText("Rejected: at least one source failed verification.","مرفوض: مرجع واحد على الأقل لم يجتز التحقق.")):hText("No reference required for this reply.","هذه الإجابة لا تحتاج مرجعًا.");
   details.append(make("p",decision,r.checks.some(x=>!x.passed)?"source-miss":"source-pass"));
   if(r.used.length){details.append(make("p",hText("Top result matches a used reference: ","أول نتيجة تطابق مرجع الإجابة: ")+(r.top1?hText("Yes","نعم"):hText("No","لا"))+" · "+hText("Top 5 match: ","تطابق ضمن أول ٥: ")+(r.top5?hText("Yes","نعم"):hText("No","لا")),r.top5?"source-pass":"source-miss"))}
   details.append(make("strong",hText("Answer","الإجابة")));details.append(make("div",entry.answer,"history-answer"));
   details.append(make("strong",hText("Retrieved passages","المقاطع المسترجعة")));
   if(!r.retrieved.length)details.append(make("p",hText("No scored matches.","لا توجد نتائج مطابقة.")));
   r.retrieved.forEach((hit,i)=>{
     const p=ArenaKnowledge.byRef[hit.ref];if(!p)return;
     const block=make("div",undefined,"retrieval-detail");
     block.append(make("strong",(i+1)+". ["+p.ref+"] "+p.heading));
     block.append(make("p",p.page+" · "+p.lang+" · "+p.status+" · RRF "+hit.score.toFixed(4)+" · BM25 "+hit.bm25.toFixed(2)+" · Cosine "+hit.vector.toFixed(3),"history-meta"));
     block.append(make("p",p[entry.lang]||p.en));details.append(block);
   });
   r.lookups.forEach(ref=>{const p=ArenaKnowledge.byRef[ref];if(!p)return;const block=make("div",undefined,"retrieval-detail");block.append(make("strong","["+ref+"] "+p.heading+" · "+hText("Direct lookup","جلب مباشر")),make("p",p[entry.lang]||p.en));details.append(block)});
   if(r.checks.length){
     const checks=make("div",undefined,"retrieval-detail");checks.append(make("strong",hText("Source validation","التحقق من المراجع")));
     r.checks.forEach(x=>checks.append(make("p",x.ref+" · Exists: "+x.exists+" · Given: "+x.given+" · In Force: "+x.inForce,x.passed?"source-pass":"source-miss")));details.append(checks);
   }
   wrap.append(details);
 }
 if(wrap.children.length>1)wrap.children[1].open=true;
}
function renderRetrievalTests(){
 const rows=ArenaKnowledge.evaluateRetrieval(),container=$("evaluationResults");container.replaceChildren();
 const box=make("section",undefined,"evaluation-box");box.append(make("h3",hText("Retrieval evaluation · 10 reference questions","تقييم الاسترجاع · ١٠ أسئلة مرجعية")));
 box.append(make("p",hText("Curated demonstration set, not an independent benchmark or model accuracy score.","مجموعة اختبار تجريبية محددة، وليست معيارًا مستقلًا أو مقياس دقة نموذج."),"form-note"));
 const table=make("table",undefined,"retrieval-table"),head=make("tr");["Method","Hit@1","Hit@5","MRR"].forEach(x=>head.append(make("th",x)));table.append(head);
 const names={bm25:"BM25",vectors:"Vectors",hybrid:"Hybrid (RRF)"};
 rows.forEach(r=>{const tr=make("tr");[names[r.method],r.hit1.toFixed(2),r.hit5.toFixed(2),r.mrr.toFixed(2)].forEach(v=>tr.append(make("td",v)));table.append(tr)});
 box.append(table);
 const details=make("details");details.append(make("summary",hText("Show correct vs retrieved reference (Hybrid)","اعرض المرجع الصحيح مقابل المسترجع (Hybrid)")));
 const t=make("table",undefined,"retrieval-table"),hr=make("tr");[hText("Question","السؤال"),"Correct","Retrieved",hText("Rank","الترتيب")].forEach(x=>hr.append(make("th",x)));t.append(hr);
 for(const item of rows.find(x=>x.method==="hybrid").per){const tr=make("tr");[item.q,item.correct,item.top,item.rank||"—"].forEach(x=>tr.append(make("td",String(x))));t.append(tr)}
 details.append(t);box.append(details);container.append(box);
}
$("historyButton").onclick=()=>{renderHistory();$("evaluationResults").replaceChildren();$("historyDialog").showModal()};
$("runRetrievalTests").onclick=renderRetrievalTests;
$("clearHistory").onclick=()=>{saveLocal(HISTORY_KEY,[]);renderHistory()};
