const $=id=>document.getElementById(id);let siteLang="en",assistantLang="en",assistantMode="auto",lastSport=null,bookings=[],editingParkingRef=null;
function readLocal(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function saveLocal(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
siteLang=readLocal("arena.site.lang","en");assistantMode=readLocal("arena.chat.languageMode","auto");if(!["auto","en","ar"].includes(assistantMode))assistantMode="auto";assistantLang=assistantMode==="auto"?siteLang:assistantMode;bookings=readLocal("arena.bookings.v2",[]);if(!Array.isArray(bookings))bookings=[];
const tr=(e,a)=>siteLang==="ar"?a:e;
const money=n=>tr("SAR "+n,n+" ريال");
function translateSite(){document.documentElement.lang=siteLang;document.documentElement.dir=siteLang==="ar"?"rtl":"ltr";document.querySelectorAll("[data-en][data-ar]").forEach(el=>el.textContent=el.dataset[siteLang]);$("siteLanguage").textContent=tr("العربية","English");renderCards();populateSports();refreshBooking();renderBookings();}
function renderCards(){$("courtCards").replaceChildren();Object.entries(COURTS).forEach(([key,c])=>{const article=document.createElement("article");article.className="court";article.innerHTML='<div class="court-img" role="img" aria-label="'+c[siteLang]+'" style="background-image:url(assets/'+key+'.jpg)"></div><div class="court-body"><h3>'+c[siteLang]+'</h3><div class="price">'+money(c.standard)+' <small>'+tr("/ 60 min","/ ٦٠ دقيقة")+'</small></div><div class="premium-price">Premium · '+money(c.premium)+' · '+tr("80 min","٨٠ دقيقة")+'</div><div class="court-meta">'+c.capacity+' '+tr("players","لاعبين")+'</div><button type="button">'+tr("Book court","احجز الملعب")+'</button></div>';article.querySelector("button").addEventListener("click",()=>openBooking(key));$("courtCards").append(article)})}
function populateSports(){const v=$("sportSelect").value||"football";$("sportSelect").replaceChildren();Object.entries(COURTS).forEach(([k,c])=>$("sportSelect").add(new Option(c[siteLang],k)));$("sportSelect").value=v;}
function parkingRateText(){return tr(money(PARKING.price)+" per vehicle for the full court booking.","رسوم "+money(PARKING.price)+" لكل سيارة طوال مدة حجز الملعب.")}
function availabilityText(a){return tr(a.regular+" regular and "+a.accessible+" accessible spaces available for this time.",a.regular+" موقف عادي و"+a.accessible+" موقف مخصص لذوي الإعاقة متاح لهذا الموعد.")}
function selectedParking(){return {regular:Number($("parkingRegular").value),accessible:Number($("parkingAccessible").value)}}
function updateParkingFields(){
  const date=$("bookingDate").value,start=Number($("timeSelect").value),duration=durationFor($("packageSelect").value);
  const a=$("timeSelect").value===""?{regular:0,accessible:0}:parkingAvailability(date,start,duration,bookings);
  $("parkingRegular").max=a.regular;$("parkingAccessible").max=a.accessible;
  $("parkingRate").textContent=parkingRateText();$("parkingAvailability").textContent=availabilityText(a);
  const p=selectedParking();$("parkingSubtotal").textContent=tr("Parking subtotal: ","إجمالي رسوم المواقف: ")+money(parkingPrice(p.regular,p.accessible));
  const sport=$("sportSelect").value||"football",pkg=$("packageSelect").value,n=Number($("attendees").value)||COURTS[sport].capacity;
  $("totalPrice").textContent=money(totalFor(sport,pkg,n)+parkingPrice(p.regular,p.accessible));
  $("confirmBooking").disabled=$("timeSelect").value===""||!parkingValid(p.regular,p.accessible,a);
}
function refreshBooking(){const sport=$("sportSelect").value||"football", c=COURTS[sport], pkg=$("packageSelect").value;const now=riyadhNow();$("bookingDate").min=now.date;if(!$("bookingDate").value||$("bookingDate").value<now.date)$("bookingDate").value=now.date;const previous=$("timeSelect").value,slots=slotsFor(sport,$("bookingDate").value,bookings,new Date(),pkg);$("timeSelect").replaceChildren();if(!slots.length){$("timeSelect").add(new Option(tr("No available times","لا توجد مواعيد متاحة"),""))}else{slots.forEach(h=>$("timeSelect").add(new Option(timeLabel(h,siteLang)+" – "+timeLabel(h+durationFor(pkg),siteLang),String(h))));if(slots.includes(Number(previous))&&previous!=="")$("timeSelect").value=previous}const n=Number($("attendees").value)||c.capacity;const extra=Math.max(0,n-c.capacity);$("capacityNote").textContent=tr("Up to "+c.capacity+" players on court at once. "+(extra?(pkg==="premium"?extra+" extra guest(s) × SAR 30.":extra+" extra guest(s) free; spectate or rotate."):""),"الحد الأقصى داخل الملعب "+c.capacity+" لاعبين. "+(extra?(pkg==="premium"?extra+" مرافق إضافي × ٣٠ ريالًا.":extra+" مرافق إضافي مجانًا للمشاهدة أو التناوب."):""));updateParkingFields(); }
function openBooking(sport="football",pkg="standard",people=null){$("sportSelect").value=sport;$("attendees").value=people||COURTS[sport].capacity;$("bookingDate").value=riyadhNow().date;$("packageSelect").value=pkg;$("parkingRegular").value=0;$("parkingAccessible").value=0;$("bookingMessage").textContent="";$("bookingMessage").className="";refreshBooking();if(!$("bookingDialog").open)$("bookingDialog").showModal();}
function bookingIsUpcoming(b){const n=riyadhNow();return b.date>n.date||b.date===n.date&&bookingStart(b)>=n.hour*60+n.minute}
function openParking(){bookings=readLocal("arena.bookings.v2",bookings);if(bookings.some(bookingIsUpcoming)){renderBookings();if(!$("myBookings").open)$("myBookings").showModal()}else{openBooking(lastSport||"football");$("parkingRegular").focus()}}
function editParking(reference){
  bookings=readLocal("arena.bookings.v2",bookings);const b=bookings.find(x=>x.reference===reference);
  if(!b||!bookingIsUpcoming(b))return;
  editingParkingRef=reference;$("editRegular").value=b.parkingRegular||0;$("editAccessible").value=b.parkingAccessible||0;
  $("parkingBookingInfo").textContent=COURTS[b.sport][siteLang]+" · "+b.date+" · "+timeLabel(bookingStart(b),siteLang);
  $("editParkingError").textContent="";refreshEditParking();
  if($("myBookings").open)$("myBookings").close();$("parkingDialog").showModal();
}
function refreshEditParking(){
  const b=bookings.find(x=>x.reference===editingParkingRef);if(!b)return;
  const a=parkingAvailability(b.date,bookingStart(b),bookingDuration(b),bookings,b.reference);
  $("editRegular").max=a.regular;$("editAccessible").max=a.accessible;
  $("editParkingRate").textContent=parkingRateText();$("editAvailability").textContent=availabilityText(a);
  $("editTotal").textContent=money(parkingPrice(Number($("editRegular").value),Number($("editAccessible").value)));
}
$("editRegular").oninput=refreshEditParking;$("editAccessible").oninput=refreshEditParking;
$("parkingForm").onsubmit=e=>{e.preventDefault();bookings=readLocal("arena.bookings.v2",bookings);const b=bookings.find(x=>x.reference===editingParkingRef);if(!b||!bookingIsUpcoming(b)){$("editParkingError").textContent=tr("This booking is not available for changes.","هذا الحجز غير متاح للتعديل.");return}const regular=Number($("editRegular").value),accessible=Number($("editAccessible").value);
  const a=parkingAvailability(b.date,bookingStart(b),bookingDuration(b),bookings,b.reference);
  if(!parkingValid(regular,accessible,a)){$("editParkingError").textContent=tr("Not enough parking spaces. Choose a smaller number.","لا تتوفر مواقف كافية. اختر عددًا أقل.");refreshEditParking();return}
  b.total=b.total-(b.parkingCost||0)+parkingPrice(regular,accessible);b.parkingRegular=regular;b.parkingAccessible=accessible;b.parkingCost=parkingPrice(regular,accessible);
  saveLocal("arena.bookings.v2",bookings);$("parkingDialog").close();renderBookings();$("myBookings").showModal();refreshBooking();
};
function renderBookings(){const list=$("bookingList");list.replaceChildren();if(!bookings.length){const p=document.createElement("p");p.textContent=tr("No demo bookings yet.","لا توجد حجوزات تجريبية بعد.");list.append(p);return}bookings.slice().reverse().forEach(b=>{const div=document.createElement("div");div.className="booking-entry";const strong=document.createElement("strong");strong.textContent=COURTS[b.sport]?.[siteLang]+" · "+b.reference;div.append(strong);const p=document.createElement("p");p.textContent=b.date+" | "+timeLabel(bookingStart(b),siteLang)+" – "+timeLabel(bookingStart(b)+bookingDuration(b),siteLang)+" | "+(b.package==="premium"?"Premium":"Standard");div.append(p);const p2=document.createElement("p");p2.textContent=b.attendees+" "+tr("attendees","حضور")+" · "+money(b.total);div.append(p2);const p3=document.createElement("p");p3.textContent=tr("Parking: ","المواقف: ")+(b.parkingRegular||0)+" "+tr("regular","عادي")+" · "+(b.parkingAccessible||0)+" "+tr("accessible","مخصص")+" · "+money(b.parkingCost||0);div.append(p3);if(bookingIsUpcoming(b)){const edit=document.createElement("button");edit.className="parking-action";edit.textContent=tr("Reserve / edit parking","حجز / تعديل المواقف");edit.onclick=()=>editParking(b.reference);div.append(edit)}const btn=document.createElement("button");btn.textContent=tr("Cancel demo booking","إلغاء الحجز التجريبي");btn.onclick=()=>{bookings=bookings.filter(x=>x.reference!==b.reference);saveLocal("arena.bookings.v2",bookings);renderBookings();refreshBooking()};div.append(btn);list.append(div)})}
$("siteLanguage").onclick=()=>{siteLang=siteLang==="en"?"ar":"en";saveLocal("arena.site.lang",siteLang);translateSite()};
$("heroBook").onclick=()=>openBooking();$("bookingsButton").onclick=()=>{renderBookings();$("myBookings").showModal()};document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close).close());
$("sportSelect").addEventListener("change",()=>{$("attendees").value=COURTS[$("sportSelect").value].capacity;refreshBooking()});
["bookingDate","packageSelect","attendees"].forEach(id=>$(id).addEventListener(id==="attendees"?"input":"change",refreshBooking));
["parkingRegular","parkingAccessible"].forEach(id=>$(id).addEventListener("input",updateParkingFields));$("timeSelect").addEventListener("change",updateParkingFields);
$("bookingForm").onsubmit=e=>{e.preventDefault();const sport=$("sportSelect").value,date=$("bookingDate").value,start=Number($("timeSelect").value),pkg=$("packageSelect").value,attendees=Number($("attendees").value);bookings=readLocal("arena.bookings.v2",bookings);const msg=$("bookingMessage");msg.className="";if(!slotsFor(sport,date,bookings,new Date(),pkg).includes(start)||!Number.isInteger(attendees)||attendees<1||attendees>50){msg.textContent=tr("This time is no longer available or the group size is invalid. Please choose again.","الموعد غير متاح أو العدد غير صالح. اختر مرة أخرى.");refreshBooking();return}const p=selectedParking(),a=parkingAvailability(date,start,durationFor(pkg),bookings);if(!parkingValid(p.regular,p.accessible,a)){msg.textContent=tr("Not enough parking spaces for this booking.","لا تتوفر مواقف كافية لهذا الحجز.");updateParkingFields();return}const reference="AR-"+Date.now().toString(36).slice(-6).toUpperCase();const parkingCost=parkingPrice(p.regular,p.accessible),total=totalFor(sport,pkg,attendees)+parkingCost;bookings.push({sport,date,start,duration:durationFor(pkg),package:pkg,attendees,total,reference,parkingRegular:p.regular,parkingAccessible:p.accessible,parkingCost});const saved=saveLocal("arena.bookings.v2",bookings);$("bookingDialog").close();renderBookings();$("myBookings").showModal();addMessage(assistantLang==="ar"?"تم إنشاء حجز تجريبي "+reference+" لـ "+COURTS[sport].ar+" بتاريخ "+date+" الساعة "+timeLabel(start,"ar")+" – "+timeLabel(start+durationFor(pkg),"ar")+". الإجمالي: "+total+" ريال. "+(saved?"حُفظ على هذا المتصفح.":"الحجز محفوظ مؤقتًا في الصفحة فقط."):"Demo booking "+reference+" created for "+COURTS[sport].en+" on "+date+" at "+timeLabel(start)+" – "+timeLabel(start+durationFor(pkg))+". Total: SAR "+total+". "+(saved?"Saved in this browser.":"Saved temporarily on this page only."),"bot",assistantLang);};
function addMessage(message,role="bot",lang=assistantLang,action=null,pkg="standard",people=null){const div=document.createElement("div");div.className="message "+role;div.dir=role==="user"?"auto":lang==="ar"?"rtl":"ltr";div.textContent=message;if(action){const button=document.createElement("button");button.className="message-action";button.textContent=action==="parking"?(lang==="ar"?"احجز موقفًا":"Reserve parking"):(lang==="ar"?"افتح الحجز":"Open booking");button.onclick=()=>action==="parking"?openParking():openBooking(action,pkg,people);div.append(button)}$("chatBody").append(div);$("chatBody").scrollTop=$("chatBody").scrollHeight;}
const quicks={en:["Court prices","Available padel times","Booking packages","Reserve parking","Facilities"],ar:["أسعار الملاعب","مواعيد البادل المتاحة","باقات الحجز","حجز المواقف","المرافق"]};
function updateChatControls(){const ar=assistantLang==="ar";$("assistantLanguage").value=assistantMode;$("chatInput").placeholder=ar?"اسألني عن الملاعب والحجز...":"Ask me about courts and bookings...";$("chatInput").dir="auto";$("quickQuestions").replaceChildren();quicks[assistantLang].forEach(q=>{const button=document.createElement("button");button.textContent=q;button.type="button";button.onclick=()=>ask(q);$("quickQuestions").append(button)})}
function setAssistantLanguage(initial=false){
  assistantLang=assistantMode==="auto"?(initial?siteLang:assistantLang):assistantMode;
  updateChatControls();const ar=assistantLang==="ar";
  const message=initial?(ar?"أهلًا! أنا مساعد أرينا. اسألني عن الأسعار والمواعيد والباقات والمرافق أو احجز ملعبك.":"Hi! I'm Arena's booking assistant. Ask about court prices, available times, packages or facilities. I can help you book a court, too."):assistantMode==="auto"?(ar?"برد عليك بنفس لغة سؤالك تلقائيًا.":"I'll automatically reply in the language you use."):(ar?"تم تغيير لغة إجاباتي إلى العربية.":"I'll reply in English from now on.");
  addMessage(message,"bot",assistantLang);
}
let aiBusy=false;
async function ask(q){
  if(aiBusy||!q.trim())return;
  aiBusy=true;
  addMessage(q,"user");
  if(assistantMode==="auto")assistantLang=replyLanguage(q);else assistantLang=assistantMode;
  updateChatControls();
  const lang=assistantLang,context=lastSport;
  const ranked=ArenaKnowledge.rank(q,"hybrid",context,5);
  const rule=questionAnswer(q,lang,bookings,context);
  addMessage("…","bot",lang);
  const typing=$("chatBody").lastElementChild;
  try{
    const result=await askAI(q,lang,rule);
    typing.remove();
    const retrieval=ArenaKnowledge.trace(q,result,context,ranked);
    lastSport=result.sport;
    addMessage(result.reply,"bot",lang,result.action,result.preferredPackage,result.attendeeCount);
    rememberChat(q,result.reply);
    if(typeof recordHistory==="function")recordHistory(q,result,lang,retrieval);
  }finally{typing.remove();aiBusy=false;}
}
$("assistantLanguage").onchange=e=>{assistantMode=e.target.value;saveLocal("arena.chat.languageMode",assistantMode);setAssistantLanguage()};
$("chatForm").onsubmit=e=>{e.preventDefault();const q=$("chatInput").value.trim();if(q){$("chatInput").value="";ask(q)}};
translateSite();setAssistantLanguage(true);
