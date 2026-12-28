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

// A description edit invalidates the full translation, even when these fields stay unchanged.
export function cardCity(lang:string, city:string, translated?:string) {
  return translated || (lang==='zh' ? cities[city.trim()] : undefined) || city;
}
export function cardRole(lang:string, role:string) {
  return lang==='zh' && /[а-яё]/i.test(role) ? roles[role.trim()] || '' : role;
}
