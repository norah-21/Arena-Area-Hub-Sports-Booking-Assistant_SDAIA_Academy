/* Bilingual knowledge base, section chunks, hybrid retrieval (BM25 + TF-IDF cosine + RRF).
   All sources derive from the project's configured demo facts; no external model is called. */
const KCore=typeof module!=="undefined"?require("./core.js"):{COURTS,PARKING,POLICY,normalise,groupSize,detectSport};
const KB=[];
function section(ref,heading,en,ar,tags,status="in force"){
  KB.push({ref,page:ref.split(".")[0],heading,lang:"en/ar",status,en,ar,tags});
}
section("P01.1","Opening hours & duration","Open daily 8 AM to midnight. Standard: 60 minutes. Premium: 80 minutes.","مفتوح يومياً من ٨ صباحاً حتى منتصف الليل. Standard ٦٠ دقيقة وPremium ٨٠ دقيقة.","hours schedule open opening working time duration اوقات دوام يفتح يقفل مدة");
section("P01.2","How to book","Choose a sport, date, package, available time and attendees. Review the total and confirm a demo court booking.","اختر الرياضة والتاريخ والباقة والموعد المتاح وعدد الحضور، ثم راجع الإجمالي وأكد الحجز التجريبي.","booking book reserve how طريقة الحجز احجز 7ajz");
section("P01.3","Supported sports","Only football, padel and tennis are offered. No basketball, volleyball, squash, badminton or pickleball courts.","تتوفر كرة القدم والبادل والتنس فقط. لا تتوفر كرة السلة أو الطائرة أو الاسكواش أو الريشة أو البيكلبول.","sports available court basketball baskatball volleyball basketballcourt facilities كرة السلة رياضات ملاعب");
let sportIndex=1;
for(const [key,c] of Object.entries(KCore.COURTS)){
  const sportTags=key+" "+c.ar+" "+(key==="football"?"soccer kora koora":key==="padel"?"paddle badel":"tenes");
  section("P02."+sportIndex,c.en+" prices",c.en+" court: Standard SAR "+c.standard+" for 60 minutes; Premium SAR "+c.premium+" for 80 minutes. Prices are per court.",c.ar+": Standard "+c.standard+" ريال لمدة ٦٠ دقيقة؛ Premium "+c.premium+" ريال لمدة ٨٠ دقيقة. السعر للملعب كاملًا.",sportTags+" price cost pricing fee كم سعر اسعار تكلف se3r cost");
  sportIndex++;
  section("P02."+sportIndex,c.en+" capacity",c.en+" court supports a maximum of "+c.capacity+" players simultaneously.",c.ar+" تستوعب "+c.capacity+" لاعبين في الوقت نفسه.",sportTags+" capacity people group players count attendees how many سعة عدد اشخاص لاعبين استيعاب 3adad");
  sportIndex++;
}
const policyTags=["refund eligibility cancelled double booked cancellation استرداد الغاء حجز مزدوج","refund request deadline claim period submit days مهلة تقديم طلب استرداد خلال","refund method payment original card طريقة وسيلة دفع استرداد","refund processing arrival receive how long takes days متى يوصل يصل يستغرق مدة المبلغ المسترد"];
KCore.POLICY.forEach((p,i)=>section(p.ref,["Refund eligibility","Refund request deadline","Refund method","Refund processing time"][i],p.en,p.ar,policyTags[i],p.active?"in force":"superseded"));
section("P04.1","Standard package","Standard includes a 60-minute private court, restrooms and changing rooms. Parking and café orders are separate.","ستاندرد يشمل ملعب لمدة ٦٠ دقيقة ودورات المياه وغرف تبديل الملابس. المواقف والكافيه بمقابل منفصل.","standard package included benefits باقة ستاندرد مزايا مدة 60");
section("P04.2","Premium package","Premium includes an 80-minute court, equipment, private group seating, restrooms and changing rooms. Parking and café orders are separate.","بريميوم يشمل ملعب لمدة ٨٠ دقيقة، معدات رياضية، جلسة خاصة، دورات مياه وغرف تبديل الملابس. المواقف والكافيه بمقابل منفصل.","premium package benefits equipment seating مزايا باقة بريميوم 80");
section("P04.3","Paid parking",`There are ${KCore.PARKING.regular+KCore.PARKING.accessible} parking spaces, including ${KCore.PARKING.accessible} accessible spaces. Reserve parking for SAR ${KCore.PARKING.price} per car per booking, subject to availability.`,`يوجد ${KCore.PARKING.regular+KCore.PARKING.accessible} موقف، منها ${KCore.PARKING.accessible} لذوي الإعاقة. حجز الموقف برسوم ${KCore.PARKING.price} ريال لكل سيارة طوال مدة الحجز حسب التوفر.`,"parking car park reserve parking fee accessibility space mawaqef مواقف موقف باركنق باركنج سيارة رسوم");
section("P04.4","Café access","The café is available to court booking customers only, in both packages. All food and drinks are purchased separately.","الكافيه متاح لعملاء حجز الملاعب فقط في جميع الباقات. جميع المأكولات والمشروبات بمقابل منفصل.","café cafe coffee restaurant food drinks snacks free كافيه طعام اكل مشروبات مجاني مطعم");
section("P05.1","Seating","There are general seating areas; Premium includes a private seating area.","توجد جلسات عامة، وتشمل Premium جلسة خاصة للمجموعة.","seating lounge sitting private seating جلسة جلسات استراحة مكان للجلوس");
section("P05.2","Changing rooms","Changing rooms are included with a booking.","غرف تبديل الملابس مشمولة في الحجز.","changing room locker room غرف تبديل ملابس");
section("P05.3","Restrooms","Restrooms are available to visitors.","دورات المياه متاحة للزوار.","restrooms bathroom toilet دورات مياه حمام");
section("P05.4","Equipment rental","Sports equipment rental is available. Equipment is included in Premium.","يتوفر تأجير المعدات الرياضية، وهي مشمولة في Premium.","equipment rental rackets gear معدات مضارب تأجير");
section("P05.5","Additional attendees","On-court capacity must not be exceeded. Extra guests may watch or rotate. Standard extra spectators have no additional fee; Premium costs SAR 30 for each attendee above the included capacity.","لا يجوز تجاوز سعة الملعب في نفس الوقت. يمكن للمرافقين المشاهدة أو التناوب. المرافق الإضافي ضمن Standard دون رسوم إضافية؛ Premium يضيف ٣٠ ريال لكل شخص فوق العدد المشمول.","extra guest fifth additional attendee spectator rotate over capacity مرافق اضافي خامس زياده تناوب");
section("P06.1","Available slots","Demo court slots are calculated from 8 AM to midnight in 20-minute start increments. The selected 60- or 80-minute duration cannot overlap another booking on this browser.","المواعيد التجريبية تبدأ من الساعة ٨ صباحًا حتى منتصف الليل بفواصل ٢٠ دقيقة، مع عدم تداخل مدة الحجز مع حجز آخر في المتصفح.","available slots availability booking time tomorrow today schedule اوقات مواعيد متاح متوفر بكرة موعد");
section("P31.2","Archived lab example","Refund claims within 7 days. This is an inactive lab example, not a current Arena policy.","مثال من اللاب: تقديم الطلب خلال ٧ أيام. هذا مرجع اختباري غير سارٍ وليس سياسة أرينا الحالية.","refund claim deadline 7 days طلب استرداد", "superseded");
const ACTIVE=KB.filter(x=>x.status==="in force");
const byRef=Object.fromEntries(KB.map(x=>[x.ref,x]));
const concepts=[
 ["football",/football|soccer|foot ball|kora|koora|koret|كره القدم|كوره|قدم/],
 ["padel",/padel|paddle|badel|badal|بادل/],
 ["tennis",/tennis|tenes|تنس/],
 ["price",/how much|price|cost|rate|fee|se3r|s3r|سعر|اسعار|تكلف|بكم|ريال/],
 ["capacity",/capacity|how many people|how many players|players|3adad|استيعاب|سعه|سعت[هه]|يتسع|عددنا|عدد|لاعبين|اشخاص/],
 ["available",/available|availability|slots?|schedule|tomorrow|today|متاح|متوفر|مواعيد|اوقات|موعد|بكره|غدا/],
 ["hours",/opening|working hours|open daily|close|يفتح|يقفل|دوام|ساعات العمل/],
 ["booking",/how to book|reserve|book(?:ing)?|7ajz|طريقه الحجز|حجز|احجز/],
 ["premium",/premium|بريميوم/],["standard",/standard|ستاندرد/],
 ["package",/package|benefits|difference|compare|باقه|باقات|مزايا|مميزات|الفرق/],
 ["parking",/parking|car park|mawaqef|mawagif|موقف|مواقف|باركنق|باركنج|باركينج/],
 ["cafe",/cafe|café|coffee|restaurant|food|drink|snack|كافيه|قهوه|طعام|اكل|مشروب|مطعم/],
 ["seating",/seating|lounge|جلسه|جلسات|استراحه/],
 ["equipment",/equipment|rackets?|gear|معدات|مضرب|مضارب|تاجير/],
 ["changing",/changing room|locker room|تبديل|غرف ملابس/],
 ["restroom",/restrooms?|bathroom|toilet|دورات مياه|حمام/],
 ["refund",/refund|استرداد|استرجاع|ارجاع المبلغ|المبلغ المسترد/],
 ["refund_arrival",/process|receiv|arriv|how long|يوصل|وصول|يستغرق|متى.*المبلغ|متي.*المبلغ|متى.*استرداد|متي.*استرداد/],
 ["refund_deadline",/claim|submit|request|deadline|مهله|تقديم|طلب استرداد|كم يوم/],
 ["refund_method",/original payment|payment method|وسيله الدفع|طريقه الاسترداد/],
 ["refund_eligible",/eligible|cancel|double.book|الغاء|مزدوج/],
 ["unsupported",/basket\s*ball|baskatball|volley\s*ball|سله|طائره|اسكواش|badminton|pickleball|بيكلبول/],
 ["extra",/extra|additional|spectator|fifth|خامس|مرافق|اضافي|تناوب/]
];
const stop=new Set("a an the is are of for in to on at and or i we you my how many what with can do does will there be from كم هل كيف وش ما في من على الى الي عن مع و او ال يوجد هل عندكم".split(" "));
function tokens(input,contextSport=null,isQuestion=false){
  const q=KCore.normalise(input);
  const plain=(q.match(/[a-z0-9]+|[\u0621-\u064a]+/g)||[]).map(w=>w.length>3&&w.startsWith("ال")?w.slice(2):w).filter(t=>!stop.has(t));
  const tags=concepts.filter(([,r])=>r.test(q)).map(([tag])=>"@"+tag);
  if(isQuestion&&KCore.groupSize(q)!==null&&!tags.includes("@capacity"))tags.push("@capacity");
  if(isQuestion&&tags.some(t=>["@premium","@standard"].includes(t))&&!tags.some(t=>["@package","@price","@capacity","@available","@parking","@cafe","@equipment","@seating","@changing","@restroom","@extra"].includes(t)))tags.push("@package");
  if(contextSport&&tags.some(t=>["@price","@capacity","@available"].includes(t))&&!tags.some(t=>["@football","@padel","@tennis"].includes(t)))tags.push("@"+contextSport);
  return [...plain,...tags,...tags];
}
const corpus=ACTIVE.map(p=>tokens(p.heading+" "+p.en+" "+p.ar+" "+p.tags));
const df=new Map();
for(const doc of corpus)for(const term of new Set(doc))df.set(term,(df.get(term)||0)+1);
const avgLen=corpus.reduce((n,x)=>n+x.length,0)/corpus.length;
function bm25(termList,doc){
  let score=0;const k1=1.5,b=.75;
  for(const term of new Set(termList)){
    const n=df.get(term)||0,tf=doc.filter(t=>t===term).length;if(!tf)continue;
    const idf=Math.log(1+(corpus.length-n+.5)/(n+.5));
    score+=idf*tf*(k1+1)/(tf+k1*(1-b+b*doc.length/avgLen));
  }
  return score;
}
function textVector(terms){
  const v=new Map();
  for(const term of terms){
    const idf=Math.log((corpus.length+1)/((df.get(term)||0)+1))+1;
    v.set(term,(v.get(term)||0)+idf*(term[0]==="@"?2:1));
    if(term[0]!=="@"&&term.length>=4)for(let i=0;i<=term.length-3;i++){const tri="#"+term.slice(i,i+3);v.set(tri,(v.get(tri)||0)+.16);}
  }
  return v;
}
const vectors=corpus.map(textVector);
function cosine(a,b){let dot=0,aa=0,bb=0;for(const [k,v] of a){aa+=v*v;dot+=v*(b.get(k)||0)}for(const v of b.values())bb+=v*v;return aa&&bb?dot/Math.sqrt(aa*bb):0}
function rank(question,method="hybrid",contextSport=null,k=5){
  const ts=tokens(question,contextSport,true),qv=textVector(ts);
  const scores=ACTIVE.map((p,i)=>({ref:p.ref,bm25:bm25(ts,corpus[i]),vector:cosine(qv,vectors[i])}));
  const b=scores.filter(x=>x.bm25>0).sort((x,y)=>y.bm25-x.bm25);
  const v=scores.filter(x=>x.vector>0).sort((x,y)=>y.vector-x.vector);
  const rrf=new Map();
  for(const ranked of [b.slice(0,12),v.slice(0,12)]) ranked.forEach((x,i)=>rrf.set(x.ref,(rrf.get(x.ref)||0)+1/(60+i+1)));
  const hybrid=scores.filter(x=>rrf.has(x.ref)).map(x=>({...x,score:rrf.get(x.ref)})).sort((x,y)=>y.score-x.score||(y.bm25-x.bm25));
  const list=method==="bm25"?b.map(x=>({...x,score:x.bm25})):method==="vectors"?v.map(x=>({...x,score:x.vector})):hybrid;
  return list.slice(0,k);
}
function verifyReferences(used,given){
  return used.map(ref=>({ref,exists:!!byRef[ref],given:given.includes(ref),inForce:byRef[ref]?.status==="in force",passed:!!byRef[ref]&&given.includes(ref)&&byRef[ref].status==="in force"}));
}
function trace(question,result,contextSport=null,ranked=null){
 const retrieved=ranked||rank(question,"hybrid",contextSport),refs=retrieved.map(x=>x.ref);
 const used=result.usedRefs||[];
 // For deterministic tools and multi-source answers, look up any required in-force passage
 // not present in the top-k. Log these separately rather than inflating search metrics.
 const lookups=used.filter(ref=>!refs.includes(ref)&&byRef[ref]?.status==="in force");
 const given=[...refs,...lookups];
 return {retrieved,used,lookups,checks:verifyReferences(used,given),
   top1:used.length?used.includes(refs[0]):null,top5:used.length?used.some(r=>refs.includes(r)):null};
}
const TESTS=[
 {q:"كم سعر حجز البادل؟",correct:"P02.3"},
 {q:"What is the capacity of the tennis court?",correct:"P02.6"},
 {q:"kam se3r football?",correct:"P02.1"},
 {q:"كم عدد players في ملعب كرة القدم؟",correct:"P02.2"},
 {q:"هل اقدر احجز باركنق قبل اجي؟",correct:"P04.3"},
 {q:"When will my refund arrive?",correct:"P03.4"},
 {q:"كم يوم لتقديم طلب الاسترداد؟",correct:"P03.2"},
 {q:"What is included in Premium?",correct:"P04.2"},
 {q:"هل الكافيه مجاني؟",correct:"P04.4"},
 {q:"Is there a basketball court?",correct:"P01.3"}
];
function evaluateRetrieval(){
 const methods=["bm25","vectors","hybrid"],rows=methods.map(method=>{
   const per=TESTS.map(t=>{const hits=rank(t.q,method,null,5),i=hits.findIndex(x=>x.ref===t.correct);return {...t,top:hits[0]?.ref||"—",rank:i+1,hit1:i===0,hit5:i>=0,rr:i>=0?1/(i+1):0}});
   const n=per.length,avg=key=>Math.round(per.reduce((a,x)=>a+Number(x[key]),0)/n*100)/100;
   return {method,hit1:avg("hit1"),hit5:avg("hit5"),mrr:avg("rr"),per};
 });
 return rows;
}
const ArenaKnowledge={KB,ACTIVE,byRef,rank,trace,verifyReferences,evaluateRetrieval,TESTS};
if(typeof module!=="undefined")module.exports=ArenaKnowledge;
