const COURTS = {
  football:{en:"Football",ar:"كرة القدم",id:"FTB-01",standard:300,premium:500,capacity:10},
  padel:{en:"Padel",ar:"البادل",id:"PAD-01",standard:200,premium:320,capacity:4},
  tennis:{en:"Tennis",ar:"التنس",id:"TEN-01",standard:150,premium:270,capacity:4}
};
const PARKING = {regular:28,accessible:2,price:15};
const POLICY = [
  {ref:"P03.1",active:true,en:"Cancelled or double-booked court reservations are eligible for a refund.",ar:"الحجوزات الملغاة أو المزدوجة مؤهلة لاسترداد المبلغ."},
  {ref:"P03.2",active:true,en:"Refund requests must be submitted within 14 days.",ar:"يجب تقديم طلب الاسترداد خلال ١٤ يومًا."},
  {ref:"P03.3",active:true,en:"Refunds are returned to the original payment method.",ar:"يُعاد المبلغ إلى وسيلة الدفع الأصلية."},
  {ref:"P03.4",active:true,en:"Refund processing may take up to 14 days.",ar:"قد تستغرق معالجة الاسترداد حتى ١٤ يومًا."}
];
function normalise(text){
  let q=text.toLowerCase().replace(/[٠-٩]/g,c=>"٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/[\u064b-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").trim();
  // Arabic-script English vocabulary used in mixed Saudi Arabic questions.
  const loanwords=[
    [/(?:ال)?(?:ريف[اوي]?ند|ريف[او]وند|رف[وي]?ند|ريفاوند|ريفوند|ريفاوندات|ريفوندات)/g," refund "],
    [/(?:ال)?(?:بوليسي|بولسي|بوليسييه|بوليسيتي)/g," policy "],
    [/(?:ال)?(?:برايس|برايز|برايسز|كوست)/g," price "],
    [/(?:ال)?(?:باكدج|باكج|بكج|باكجس|باكيج|بكيج)/g," package "],
    [/(?:ال)?(?:بريميوم|بريموم|برميوم|بريميم)/g," premium "],
    [/(?:ال)?(?:ستاندرد|ستاندر|ستاندارد)/g," standard "],
    [/(?:ال)?(?:باركنق|باركينق|باركنج|باركينج|باركنغ)/g," parking "],
    [/(?:ال)?(?:فوتبول|فوت بول)/g," football "],
    [/(?:ال)?(?:تينس|تينيس)/g," tennis "],
    [/(?:ال)?(?:كورت|كورتز|كورتس)(?=\s|[؟?!.،,]|$)/g," court "]
  ];
  for(const [pattern,replacement] of loanwords)q=q.replace(pattern,replacement);
  return q.replace(/\s+/g," ").trim();
}
function totalFor(sport,pkg,people){const c=COURTS[sport];return c[pkg]+(pkg==="premium"?Math.max(0,people-c.capacity)*30:0)}
function riyadhNow(now=new Date()){const f=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Riyadh",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(now);const p=Object.fromEntries(f.map(x=>[x.type,x.value]));return {date:p.year+"-"+p.month+"-"+p.day,hour:Number(p.hour),minute:Number(p.minute)}}
function durationFor(pkg){return pkg==="premium"?80:60}
function bookingStart(b){return Number.isFinite(b.start)?b.start:b.hour*60}
function bookingDuration(b){return b.duration||60}
function parkingAvailability(date,start,duration,bookings=[],excluding=null){
  const end=start+duration, overlapping=bookings.filter(b=>b.reference!==excluding&&b.date===date&&bookingStart(b)<end&&start<bookingStart(b)+bookingDuration(b));
  const points=[start,...overlapping.map(b=>bookingStart(b)).filter(t=>t>start&&t<end)];
  let regular=PARKING.regular,accessible=PARKING.accessible;
  for(const t of points){
    const active=overlapping.filter(b=>bookingStart(b)<=t&&t<bookingStart(b)+bookingDuration(b));
    regular=Math.min(regular,PARKING.regular-active.reduce((sum,b)=>sum+(b.parkingRegular||0),0));
    accessible=Math.min(accessible,PARKING.accessible-active.reduce((sum,b)=>sum+(b.parkingAccessible||0),0));
  }
  return {regular:Math.max(0,regular),accessible:Math.max(0,accessible)};
}
function parkingPrice(regular,accessible){return (regular+accessible)*PARKING.price}
function parkingValid(regular,accessible,available){return Number.isInteger(regular)&&Number.isInteger(accessible)&&regular>=0&&accessible>=0&&regular<=available.regular&&accessible<=available.accessible}
function slotsFor(sport,date,bookings=[],now=new Date(),pkg="standard"){
  const r=riyadhNow(now), duration=durationFor(pkg);
  if(date<r.date)return [];
  return Array.from({length:48},(_,i)=>480+i*20).filter(start=>start+duration<=1440
    && !(date===r.date&&start<r.hour*60+r.minute)
    && !bookings.some(b=>b.sport===sport&&b.date===date&&start<bookingStart(b)+bookingDuration(b)&&bookingStart(b)<start+duration));
}
function timeLabel(minutes,lang="en"){const h=Math.floor(minutes/60)%24,m=minutes%60,n=((h+11)%12)+1;return n+":"+String(m).padStart(2,"0")+" "+(lang==="ar"?(h<12?"ص":"م"):(h<12?"AM":"PM"))}
function detectSport(q){return /padel|paddle|bad(e|a)l|padl|بادل|البادل/.test(q)?"padel":/tennis|tenes|tns|tens|تنس/.test(q)?"tennis":/football|soccer|foot ball|kora|kora(t)?|koora|koret|kr(a|t)|كره|قدم|كوره/.test(q)?"football":null}
function replyLanguage(text){
  if(/[\u0600-\u06ff]/.test(text))return "ar";
  if(/\b(kam|keef|kaif|kef|shlon|shlonak|wesh|wish|esh|wein|wain|mawaqef|mawaqif|mawa3eed|se3r|s3r|7ajz|7agz|a7jz|3adad|awqat|awkat|esterdad|estrdad|la3b|salam|marhaba|ahlan|akl|marafeq|ana|ma3i|ma3ay|ashkhas|la3been)\b/i.test(text))return "ar";
  return "en";
}
// Read a group-size request, including Arabic number words and "me plus N".
function groupSize(q){
  const numbers={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,واحد:1,واحده:1,اثنين:2,اثنان:2,ثنين:2,اثنتين:2,ثلاث:3,ثلاثه:3,اربع:4,اربعه:4,خمس:5,خمسه:5,ست:6,سته:6,سبع:7,سبعه:7,ثمان:8,ثمانيه:8,ثماني:8,تسع:9,تسعه:9,عشر:10,عشره:10,عشرين:20,"2":2};
  const groupWords=/people|players|persons|friends|attendees|guests|our group|group of|we are|we're|we have|party of|bring|come with|me and|myself and|اشخاص|شخص|لاعبين|لاعب|اصحاب|اصدقاء|صديقات|صديق|طلاب|مرافقين|عددنا|مجموعنا|نحن|احنا|حنا|انا\s*و|انا\s*مع|معي|معاي|اجي مع|نجي|نلعب|يجون|اشخاص|ashkhas|ash5as|la3been|la3bin|ana w|ma3i|ma3ay/;
  if(!groupWords.test(q))return null;
  const selfPlus=/\b(?:me|myself)\s+and\b|\bi\s+(?:can\s+)?(?:come|go|arrive)\s+with\b|\b(?:can i|may i)\s+(?:bring|come with)\b|\bbring\s+\d+\s+friends|انا\s*(?:و|مع)|معي|معاي|اجي مع|انا و|ana w|ma3i|ma3ay/.test(q);
  const tokens=q.match(/[a-z]+|[0-9]+|[\u0621-\u064a]+/g)||[];
  const peopleWord=/^(?:people|players|persons|friends|attendees|guests|اشخاص|شخص|لاعبين|لاعب|اصحاب|اصدقاء|صديقات|طلاب|مرافقين|ashkhas|la3been|la3bin)$/;
  const candidates=tokens.flatMap((w,i)=>{
    let value=/^\d+$/.test(w)?Number(w):numbers[w]??numbers[w.replace(/^[ولب]/,"")];
    if(!Number.isFinite(value)||value<1||value>50)return [];
    return [{value,i,score:(peopleWord.test(tokens[i+1]||"")?8:0)+(peopleWord.test(tokens[i-1]||"")?3:0)+(/^(?:انا|معي|معاي|عددنا|حنا|احنا|are|and|with|bring|of)$/.test(tokens[i-1]||"")?4:0)}]
  }).sort((a,b)=>b.score-a.score||a.i-b.i);
  if(!candidates.length)return null;
  return candidates[0].value+(selfPlus?1:0);
}
function questionAnswer(text,lang,bookings=[],lastSport=null){
  const q=normalise(text), ar=lang==="ar", t=(en,a)=>ar?a:en, sport=detectSport(q)||lastSport;
  const c=sport&&COURTS[sport];
  const attendeeCount=groupSize(q);
  const preferredPackage=/premium|بريميوم/.test(q)?"premium":"standard";
  const money=n=>ar?n+" ريال":"SAR "+n;
  const greet=/^(hi|hello|hey|salam|السلام عليكم|هلا|مرحبا|اهلا)([!.؟? ]*)$/.test(q);
  const prices=/price|cost|how much|rate|fees|se3r|s3r|sa3r|kam se|kam s|سعر|اسعار|تكلف|كم (?:الحجز|حجز)|بكم|ريال/.test(q);
  const extras=/extra|additional|fifth|5th|spectator|guest|extra person|extra player|مرافقين|مرافق اضافي|اضافي|اضافه|خامس|5 لاعبين|خمسه|زياده|احتياط/.test(q);
  const refund=/refund|استرداد|استرجاع|ارجاع|مبلغ (?:ال)?مسترد|المبلغ المسترد|رد المبلغ|refunds|radd|estrdad|esterdad|astard|الغاء|cancel/.test(q);
  const capacity=/capacity|how many (players|people)|number of players|players|3adad|3dd|kam.*(tollab|la3b)|عدد|سعه|سعت[هه]|يتسع|استيعاب|كم لاعب|طلاب|اشخاص/.test(q);
  const hours=/time|hour|available|availability|slot|schedule|awqat|awkat|aw9at|awgat|waqt|wagt|mawa3eed|mawaid|اوقات|وقت|موعد|مواعيد|متاح|متوفر|ساعات|متي|يفتح|يقفل/.test(q);
  const booking=/book|booking|reservation|7ajz|7agz|7جز|a7jz|a7جز|حجز|احجز/.test(q);
  const facilities=/facilit|amenit|parking|cafe|food|drink|lounge|equipment|جلس|مرافق|مطعم|طعام|مواقف|كافيه|معدات|مشروب|وجبات|اكل|تبديل|موقف|حمام|akl|marafeq/.test(q);
  const packageQ=/premium|standard|package|باقه|باقات|بريميوم|ستاندرد/.test(q);
  // Facility-specific answers take precedence over general capacity and pricing.
  const facilityAnswers = [
    [/parking|car park|park space|mawaqef|mawaqif|mawagif|mwaqef|مواقف|موقف|باركنج|باركينج|باركنق/, "There are 30 parking spaces, including 2 accessible spaces. Parking is reserved separately for a fee.", "يوجد ٣٠ موقف سيارة، منها موقفان مخصصان لذوي الإعاقة. حجز المواقف برسوم منفصلة."],
    [/cafe|café|coffee|food|restaurant|meal|snack|drink|كافيه|كافي|قهوه|مطعم|طعام|اكل|مأكولات|ماكولات|مشروب|وجبات|akl|gahwa/, "The café is for guests with a court booking only, including Standard and Premium. All food and drinks are charged separately.", "الكافيه متاح لعملاء حجز الملاعب فقط، في جميع الباقات. جميع المأكولات والمشروبات تُدفع بشكل منفصل."],
    [/seating|lounge|sitting area|جلس|جلوس|استراحه|jalsa/, "There are seating areas. Premium includes a private seating area for your group.", "نعم، توجد مناطق جلوس، وتشمل باقة Premium جلسة خاصة للمجموعة."],
    [/changing room|locker room|تبديل|غرف ملابس/, "Changing rooms are available and included with your booking.", "نعم، تتوفر غرف تبديل الملابس وهي مشمولة مع الحجز."],
    [/restroom|toilet|bathroom|دورات مياه|حمام/, "Restrooms are available for visitors.", "نعم، تتوفر دورات مياه للزوار."],
    [/equipment|racket|racquet|rental|rent gear|معدات|مضرب|مضارب|تاجير/, "Sports equipment rental is available and included with Premium.", "يتوفر تأجير المعدات الرياضية، وهو مشمول في باقة Premium."]
  ];
  const matchedFacilities=facilityAnswers.filter(([pattern])=>pattern.test(q));
  let reply, action=null,usedRefs=[];
  const use=(...refs)=>usedRefs.push(...refs.flat());
  const priceRef={football:"P02.1",padel:"P02.3",tennis:"P02.5"};
  const capacityRef={football:"P02.2",padel:"P02.4",tennis:"P02.6"};
  const facilityRefs=["P04.3","P04.4","P05.1","P05.2","P05.3","P05.4"];
  if(/basket\s*ball|baskat\s*ball|basktball|baskitball|كره السله|كره سله|ملعب السله|باسكت|باسكيت|volley\s*ball|كره الطائره|badminton|ريشه|squash|اسكواش|pickleball|بيكلبول/.test(q)){use("P01.3");reply=t("No, we don't have a court for that sport. Arena offers football, padel and tennis courts only.","لا، لا يتوفر ملعب لهذه الرياضة. يتوفر في أرينا ملاعب كرة القدم والبادل والتنس فقط.");}
  else if(greet)reply=t("Hello! How can I help with your next court booking?", "أهلًا! كيف أقدر أساعدك في حجز ملعبك القادم؟");
  else if(/who are you|your name|من انت|مين انت|وش اسمك/.test(q))reply=t("I'm Arena's booking assistant. I can help with court prices, availability, packages, facilities and refund policies.","أنا مساعد أرينا للحجز. أساعدك في الأسعار والمواعيد والباقات والمرافق وسياسات الاسترداد.");
  else if(refund){
    let ids=[0,1];if(/سياسه|ياسه|policy|policies|بوليسي/.test(q))ids=[0,1,2,3];if(/receive|arrive|processing|how long|when.*refund|يستغرق|يوصل|وصول|متي|مده|تاخر|مدة/.test(q))ids=[3];else if(/method|payment|وسيله|بطاقه|طريقه.*استرداد|كيف.*استرداد/.test(q))ids=[2];else if(/how many days|submit|claim|خلال|مهله|تقديم|كم يوم/.test(q))ids=[1];
    use(ids.map(i=>POLICY[i]).filter(p=>p.active).map(p=>p.ref));reply=ids.map(i=>POLICY[i]).filter(p=>p.active).map(p=>(ids.length>1?"• ":"")+p[lang]).join("\n");
  } else if(matchedFacilities.some(x=>x===facilityAnswers[0]) && /book|reserv|reserve|7ajz|price|cost|fee|free|how much|حجز|احجز|احجزه|سعر|رسوم|بكم|فلوس|مجاني|قبل اجي|متاح|متوفر/.test(q)){
    use("P04.3");
    const rate=t("Parking reservations cost SAR "+PARKING.price+" per car for the duration of your court booking. You can reserve or add parking before arrival, subject to availability.","حجز الموقف بـ "+PARKING.price+" ريال لكل سيارة طوال مدة حجز الملعب. يمكن إضافة الموقف قبل الوصول حسب التوفر.");
    reply=/free|مجاني|ببلاش/.test(q)?t("No. ","لا، ")+rate:rate;
    action="parking";
  } else if(matchedFacilities.length && !(/^(?:what|which|ما|وش|ايش).*(?:facilities|amenities|المرافق)|all facilities|جميع المرافق|كل المرافق/.test(q))){
    use(matchedFacilities.map(x=>facilityRefs[facilityAnswers.indexOf(x)]));
    reply=matchedFacilities.map(([,en,a])=>(matchedFacilities.length>1?"• ":"")+t(en,a)).join("\n");
    const asksFree=/free|complimentary|مجاني|مجانا|ببلاش/.test(q);
    if(asksFree&&matchedFacilities.length===1&&matchedFacilities[0]===facilityAnswers[1])reply=t("No, café orders are not free. Food and drinks are paid for separately in every package.","لا، طلبات الكافيه ليست مجانية. المأكولات والمشروبات بمقابل منفصل في جميع الباقات.");
  } else if(attendeeCount!==null && !(/how many|كم عدد|كم شخص|كم لاعب/.test(q)&&!prices)){
    if(!c){
      reply=t("Which court are you planning to book: football, padel or tennis?","أي ملعب تقصدين: كرة القدم، البادل أو التنس؟");
    }else if(attendeeCount<=c.capacity){
      use(capacityRef[sport]);if(prices)use(priceRef[sport]);
      reply=t("Yes! All "+attendeeCount+" of you can play together on the "+c.en.toLowerCase()+" court. The maximum is "+c.capacity+" players.","إيه، تقدرون! عددكم "+attendeeCount+"، وملعب "+c.ar+" يستوعب "+c.capacity+" لاعبين، فتقدرون تلعبون مع بعض.");
      if(prices)reply+="\n"+t("Court price: "+money(c[preferredPackage])+" for "+durationFor(preferredPackage)+" minutes.","سعر الملعب: "+money(c[preferredPackage])+" لمدة "+durationFor(preferredPackage)+" دقيقة.");
      action=sport;
    }else{
      use(capacityRef[sport],"P05.5");if(prices||/premium|بريميوم/.test(q))use(priceRef[sport]);
      const extra=attendeeCount-c.capacity;
      reply=t("You can visit as a group of "+attendeeCount+", but only "+c.capacity+" can play at one time on the "+c.en.toLowerCase()+" court. The other "+extra+" can watch or rotate in.","تقدرون تجون "+attendeeCount+" أشخاص، لكن ملعب "+c.ar+" يستوعب "+c.capacity+" لاعبين في الوقت نفسه. الباقي ("+extra+") يقدرون يتناوبون على اللعب أو يشاهدون.");
      if(prices||/premium|بريميوم/.test(q))reply+="\n"+t("Total for "+(preferredPackage==="premium"?"Premium":"Standard")+": "+money(totalFor(sport,preferredPackage,attendeeCount))+".","الإجمالي لباقة "+(preferredPackage==="premium"?"Premium":"Standard")+": "+money(totalFor(sport,preferredPackage,attendeeCount))+".");
      action=sport;
    }
  } else if(extras && !(/مرافق اضافيه|additional facilit|extra facilit|additional amenit/.test(q))){use("P05.5");if(c)use(capacityRef[sport]);if(c&&/premium|بريميوم|خامس|فifth|five|5/.test(q))use(priceRef[sport]);reply=t("Extra guests are free with Standard. With Premium, add SAR 30 for each guest above the included capacity. Only "+(c?c.capacity:"the listed number of")+" players can be on the court at the same time; extra guests can spectate or rotate.","المرافقون الإضافيون مجانيون مع Standard. في Premium يُضاف ٣٠ ريالًا لكل شخص فوق العدد المشمول. الحد الأقصى داخل الملعب في الوقت نفسه "+(c?c.capacity:"هو السعة المحددة")+"، ويمكن للمرافقين المشاهدة أو التناوب.");if(c&&/premium|بريميوم|خامس|فifth|five|5/.test(q))reply+="\n"+t("Example: "+(c.capacity+1)+" attendees cost "+money(totalFor(sport,"premium",c.capacity+1))+".","مثال: "+(c.capacity+1)+" أشخاص بتكلفة "+money(totalFor(sport,"premium",c.capacity+1))+".")}
  else if(prices){use(c?[priceRef[sport]]:Object.values(priceRef));const list=c?[c]:Object.values(COURTS);reply=list.map(x=>"• "+x[lang]+": "+(/premium|بريميوم/.test(q)&&!/standard|ستاندرد/.test(q)?"Premium "+money(x.premium):/standard|ستاندرد/.test(q)&&!/premium|بريميوم/.test(q)?"Standard "+money(x.standard):"Standard "+money(x.standard)+" · Premium "+money(x.premium))).join("\n")+"\n"+t("Prices are per court: Standard for 60 minutes, Premium for 80 minutes.","الأسعار للملعب كاملًا: Standard لمدة ٦٠ دقيقة، وPremium لمدة ٨٠ دقيقة.");action=sport||"football"}
  else if(capacity){use(c?[capacityRef[sport]]:Object.values(capacityRef));reply=(c?[c]:Object.values(COURTS)).map(x=>"• "+x[lang]+": "+x.capacity+" "+t("players","لاعبين")).join("\n");}
  else if(facilities){use(facilityRefs);reply=t("Arena offers 30 parking spaces (2 accessible), a café with food and drinks, seating areas, changing rooms, restrooms and equipment rental. Parking and café orders are paid separately by booked guests. Premium includes equipment and private seating.","يوجد ٣٠ موقف سيارة (موقفان لذوي الإعاقة)، وكافيه للمأكولات والمشروبات، وجلسات، وغرف تبديل الملابس، ودورات مياه، وتأجير معدات. الكافيه متاح لعملاء الحجز، وتُدفع رسوم المواقف وطلبات الكافيه بشكل منفصل. وتشمل Premium المعدات والجلسة الخاصة.");}
  else if(packageQ && !(hours&&/available|availability|slot|schedule|متاح|متوفر|مواعيد|موعد|اوقات/.test(q))){
    const mentionsPremium=/premium|بريميوم/.test(q),mentionsStandard=/standard|ستاندرد/.test(q);
    const both=mentionsPremium===mentionsStandard||/فرق|compare|difference|versus| vs |مقارنه/.test(q);
    const sections=[];
    if(both||mentionsStandard)use("P04.1");if(both||mentionsPremium)use("P04.2","P05.5");if(c)use(priceRef[sport]);use("P04.3","P04.4");
    if(both||mentionsStandard)sections.push(t("Standard\n• 60-minute court booking\n• Restrooms and changing rooms"+(c?"\n• Price: "+money(c.standard):""),"Standard\n• حجز الملعب لمدة ٦٠ دقيقة\n• دورات المياه وغرف تبديل الملابس"+(c?"\n• السعر: "+money(c.standard):"")));
    if(both||mentionsPremium)sections.push(t("Premium\n• 80-minute court booking\n• Restrooms and changing rooms\n• Sports equipment included\n• Private group seating\n• Additional attendees: SAR 30 each above the included capacity"+(c?"\n• Price: "+money(c.premium):""),"Premium\n• حجز الملعب لمدة ٨٠ دقيقة\n• دورات المياه وغرف تبديل الملابس\n• المعدات الرياضية مشمولة\n• جلسة خاصة للمجموعة\n• ٣٠ ريال لكل شخص إضافي فوق السعة المشمولة"+(c?"\n• السعر: "+money(c.premium):"")));
    if(c)sections.unshift(c[lang]);
    sections.push(t("Paid separately:\n• Parking\n• Café orders","تُدفع بشكل منفصل:\n• حجز المواقف\n• طلبات الكافيه"));
    reply=sections.join("\n\n");if(c)action=sport;
  }
  else if(hours){use("P01.1");if(c)use("P06.1");reply=t("Arena is open daily from 8:00 AM to midnight. Standard lasts 60 minutes; Premium lasts 80 minutes.","أرينا مفتوح يوميًا من ٨ صباحًا حتى منتصف الليل. مدة Standard ٦٠ دقيقة وPremium ٨٠ دقيقة.");if(c){let date=riyadhNow().date;const explicit=q.match(/\b\d{4}-\d{2}-\d{2}\b/);if(explicit)date=explicit[0];else if(/tomorrow|بكره|غدا/.test(q)){const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+1);date=d.toISOString().slice(0,10)}const slots=slotsFor(sport,date,bookings,new Date(),preferredPackage);reply+="\n"+t("Available demo slots on "+date+": ","المواعيد التجريبية المتاحة بتاريخ "+date+": ")+(slots.length?slots.slice(0,8).map(h=>timeLabel(h,lang)).join(" · ")+(slots.length>8?t(" · See all times in booking."," · بقية المواعيد في صفحة الحجز."):""):t("No remaining slots.","لا توجد مواعيد متبقية."));action=sport;}else action="football"}
  else if(booking||c){use("P01.2","P04.1","P04.2");reply=t("To book, select your sport, date, Standard (60 min) or Premium (80 min), an available time, and your group size. You'll see the total before confirming.","للحجز، اختر الرياضة والتاريخ وباقة Standard (٦٠ دقيقة) أو Premium (٨٠ دقيقة)، ثم الموعد المتاح وعدد الحضور. يظهر السعر الإجمالي قبل التأكيد.");action=sport||"football"}
  else reply=t("I can help with Arena court bookings, prices, opening hours, facilities, capacity and refund policies. What would you like to know?","أقدر أساعدك في حجوزات أرينا والأسعار والمواعيد والمرافق والسعة وسياسة الاسترداد. وش حابة تعرفين؟");
  return {reply,action,preferredPackage,usedRefs:[...new Set(usedRefs)],attendeeCount:action&&action!=="parking"&&attendeeCount>0&&attendeeCount<=50?attendeeCount:null,sport:detectSport(q)||lastSport};
}
if(typeof module!=="undefined")module.exports={COURTS,POLICY,PARKING,replyLanguage,groupSize,parkingAvailability,parkingPrice,parkingValid,normalise,totalFor,riyadhNow,slotsFor,timeLabel,questionAnswer,durationFor,bookingStart,bookingDuration,detectSport};
