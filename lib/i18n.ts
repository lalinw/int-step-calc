/** UI text in each supported language. English uses American spelling. `{name}`-style placeholders are filled in by `t()`. */
const en = {
  title: "Step Interest Calculator",
  intro:
    "One year of interest. Each part of the balance earns the rate of the bracket it falls in, paid and added to the balance as often as you choose.",
  storageNote:
    "Your accounts are saved only in this browser on this device. Clearing your browser's cookies and site data will delete them.",
  account: "Account",
  accountName: "Account name",
  balance: "Balance",
  interestPerYear: "Interest / year",
  accountInterest: "Account interest",
  avg: "avg",
  weightedAvgRate: "Weighted average rate",
  capital: "Capital",
  total: "Total interest",
  totalInterest: "Total interest",
  portfolioAvgRate: "Portfolio average rate",
  addAccount: "Add account",
  newAccountName: "Account {n}",
  flat: "Flat",
  steps: "{n} steps",
  interestPaid: "Interest paid",
  interestPaidHint: "How often interest is paid and added to the balance",
  yearly: "Yearly",
  semiAnnually: "Semi-annually",
  quarterly: "Quarterly",
  monthly: "Monthly",
  weekly: "Weekly",
  daily: "Daily",
  showMore: "Show more",
  collapse: "Collapse",
  editSteps: "Edit steps",
  save: "Save",
  delete: "Delete",
  deleteAccount: "Delete account",
  deleteConfirm: "Delete “{name}”?",
  recalculate: "Recalculate",
  from: "From",
  upTo: "Up to",
  ratePerYear: "Rate / year",
  balanceInStep: "Balance in step",
  stepInterest: "Step interest",
  andAbove: "and above",
  mustBeAbove: "Must be above the previous step",
  addStep: "Add step",
  removeStep: "Remove step",
  earns: "earns",
  colorScheme: "Toggle light and dark mode",
  color: "Color",
  colorBlue: "Blue",
  colorGreen: "Green",
  colorRed: "Red",
  colorPurple: "Purple",
  colorAmber: "Yellow",
  language: "Language",
  github: "GitHub",
  githubRepository: "GitHub repository",
};

export type MessageKey = keyof typeof en;
type Messages = Record<MessageKey, string>;

const th: Messages = {
  title: "เครื่องคำนวณดอกเบี้ยแบบขั้นบันได",
  intro:
    "ดอกเบี้ยหนึ่งปี แต่ละส่วนของยอดเงินจะได้รับอัตราดอกเบี้ยของขั้นที่ยอดเงินนั้นอยู่ และจ่ายเข้ายอดเงินตามความถี่ที่คุณเลือก",
  storageNote:
    "บัญชีของคุณถูกบันทึกไว้ในเบราว์เซอร์นี้บนอุปกรณ์นี้เท่านั้น การล้างคุกกี้และข้อมูลเว็บไซต์ของเบราว์เซอร์จะลบข้อมูลนี้",
  account: "บัญชี",
  accountName: "ชื่อบัญชี",
  balance: "ยอดเงิน",
  interestPerYear: "ดอกเบี้ย / ปี",
  accountInterest: "ดอกเบี้ยของบัญชี",
  avg: "เฉลี่ย",
  weightedAvgRate: "อัตราเฉลี่ยถ่วงน้ำหนัก",
  capital: "เงินต้น",
  total: "ดอกเบี้ยรวม",
  totalInterest: "ดอกเบี้ยรวม",
  portfolioAvgRate: "อัตราเฉลี่ยของพอร์ต",
  addAccount: "เพิ่มบัญชี",
  newAccountName: "บัญชี {n}",
  flat: "อัตราคงที่",
  steps: "{n} ขั้น",
  interestPaid: "การจ่ายดอกเบี้ย",
  interestPaidHint: "ความถี่ในการจ่ายดอกเบี้ยและนำไปรวมกับยอดเงิน",
  yearly: "รายปี",
  semiAnnually: "ทุกครึ่งปี",
  quarterly: "รายไตรมาส",
  monthly: "รายเดือน",
  weekly: "รายสัปดาห์",
  daily: "รายวัน",
  showMore: "แสดงเพิ่มเติม",
  collapse: "ย่อ",
  editSteps: "แก้ไขขั้น",
  save: "บันทึก",
  delete: "ลบ",
  deleteAccount: "ลบบัญชี",
  deleteConfirm: "ลบ “{name}” ใช่หรือไม่?",
  recalculate: "คำนวณใหม่",
  from: "ตั้งแต่",
  upTo: "ถึง",
  ratePerYear: "อัตรา / ปี",
  balanceInStep: "ยอดเงินในขั้น",
  stepInterest: "ดอกเบี้ยของขั้น",
  andAbove: "ขึ้นไป",
  mustBeAbove: "ต้องมากกว่าขั้นก่อนหน้า",
  addStep: "เพิ่มขั้น",
  removeStep: "ลบขั้น",
  earns: "ได้รับ",
  colorScheme: "สลับโหมดสว่างและโหมดมืด",
  color: "สี",
  colorBlue: "ฟ้า",
  colorGreen: "เขียว",
  colorRed: "แดง",
  colorPurple: "ม่วง",
  colorAmber: "เหลือง",
  language: "ภาษา",
  github: "GitHub",
  githubRepository: "คลังโค้ดบน GitHub",
};

export const MESSAGES = { en, th } satisfies Record<string, Messages>;
export type Language = keyof typeof MESSAGES;

/** Languages in the selector, in order. `name` is shown in that language. */
export const LANGUAGES: { code: Language; name: string }[] = [
  { code: "en", name: "English" },
  { code: "th", name: "ไทย" },
];

export const isLanguage = (v: unknown): v is Language => typeof v === "string" && v in MESSAGES;

/** Looks up `key` for `lang` and fills `{placeholders}` from `params`. */
export function translate(lang: Language, key: MessageKey, params?: Record<string, string | number>) {
  const text = MESSAGES[lang][key];
  return params ? text.replace(/\{(\w+)\}/g, (_, p: string) => String(params[p] ?? `{${p}}`)) : text;
}
