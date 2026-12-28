const cities: Record<string,string> = {
  'Вся Южная Корея':'全韩国','Сеул':'首尔','Инчхон':'仁川','Чонджу':'清州',
  'Чхонан':'天安','Асан':'牙山','Хвасонг, Паран':'华城，发安','Ансан':'安山',
  'Чханвон':'昌原','Тэгу':'大邱',
};
const roles: Record<string,string> = {
  'Устный и письменный переводчик':'口译与笔译员',
  'Менеджер по продажам бытовой техники COWAY':'COWAY 家电销售经理',
  'Административный специалист, переводчик':'行政事务专员兼翻译',
  'Автодилер':'汽车经销商','Медицинский координатор':'医疗协调员',
  'Консультант по аренде бытовой техники':'家电租赁顾问',
  'Страховой консультант':'保险顾问','Переводчики / Юридическое сопровождение':'翻译与法律事务协助',
};

const koCities: Record<string,string> = {
  "Вся Южная Корея": "대한민국 전역",
  "Сеул": "서울",
  "Инчхон": "인천",
  "Чонджу": "청주",
  "Чхонан": "천안",
  "Асан": "아산",
  "Хвасонг, Паран": "화성, 발안",
  "Ансан": "안산",
  "Чханвон": "창원",
  "Тэгу": "대구"
};
const koRoles: Record<string,string> = {
  "Устный и письменный переводчик": "통번역사",
  "Менеджер по продажам бытовой техники COWAY": "코웨이 가전제품 영업 매니저",
  "Административный специалист, переводчик": "행정 업무 및 통번역 전문가",
  "Автодилер": "자동차 딜러",
  "Медицинский координатор": "의료 코디네이터",
  "Консультант по аренде бытовой техники": "가전제품 렌탈 상담사",
  "Страховой консультант": "보험 상담사",
  "Переводчики / Юридическое сопровождение": "통번역 및 법률 업무 지원"
};

// A description edit invalidates the full translation, even when these fields stay unchanged.
export function cardCity(lang:string, city:string, translated?:string) {
  if (lang==='ko') {
    if (translated && !/[а-яё]/i.test(translated)) return translated;
    return koCities[city.trim()] || translated || city;
  }
  return translated || (lang==='zh' ? cities[city.trim()] : undefined) || city;
}
export function cardRole(lang:string, role:string) {
  if (lang==='ko' && /[а-яё]/i.test(role)) return koRoles[role.trim()] || '';
  return lang==='zh' && /[а-яё]/i.test(role) ? roles[role.trim()] || '' : role;
}
