const DOUBLE_REFS = ["P03.1", "P03.2", "P03.3", "P03.4"];
const DOUBLE = {
  refs: DOUBLE_REFS,
  ar: "نعتذر عن اللي صار. الحجز المزدوج يستحق استرداد المبلغ:\n١) قدمي طلب الاسترداد خلال ١٤ يومًا.\n٢) يرجع المبلغ إلى وسيلة الدفع الأصلية.\n٣) قد تستغرق المعالجة حتى ١٤ يومًا.",
  en: "Sorry about that. A double booking qualifies for a refund:\n1) Submit the request within 14 days.\n2) It goes back to your original payment method.\n3) Processing may take up to 14 days."
};
const DOUBLE_WORDS = /double.?book|حجز مزدوج|دبل ?بوك|محجوز لغيري|يلعبون في وقت|نفس الوقت/i;
const REFUND_WORDS = /ابي فلوسي|ترجع فلوسي|ارجع فلوسي|money back/i;

// فهم محلي بالكلمات، بدون إرسال أي شي
async function askAI(question, lang, rule) {
  if (DOUBLE_WORDS.test(question)) return { ...rule, reply: DOUBLE[lang], usedRefs: DOUBLE.refs, action: null };
  if (REFUND_WORDS.test(question)) return { ...rule, reply: ArenaKnowledge.byRef["P03.1"][lang], usedRefs: ["P03.1"], action: null };
  return rule;
}
function rememberChat() {}
