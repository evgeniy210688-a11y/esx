type Copy = [headline: string, service: string, detail?: string, level?: string];
type Campaign = 'klondike' | 'host' | 'visa' | 'pool' | 'flowers' | 'park' | 'moto' | 'elina';

export const bannerCopy: Record<'ru' | 'ko' | 'en' | 'zh', Record<Campaign, Copy>> = {
  ru: {
    klondike: ["KLONDIKE","Бильярдный клуб","Хвасонг · Паран"],
    elina: ['Элина', 'Страховой агент в Корее'],
    moto: ['Виталий', 'Продажа и экспорт', 'мотоциклов из Кореи'],
    park: ['Екатерина Пак', 'Медицинский координатор', 'Русско-корейский перевод', 'Корейский язык — 5-й гып'],
    host: ['Михаил Ким', 'Ведущий мероприятий', 'Свадьбы и юбилеи в Южной Корее'],
    visa: ['Визы в Южной Корее', 'Продление и смена визы', 'Переводы и сопровождение'],
    pool: ['Пятнадцатый шар', 'Бильярдный клуб в Сосане', 'Русский бильярд и пул'],
    flowers: ['Цветы в Ансане', 'Авторские букеты'],
  },
  en: {
    klondike: ["KLONDIKE","Billiard club","Hwaseong · Baran"],
    elina: ['Elina', 'Insurance agent in Korea'],
    moto: ['Vitaliy', 'Motorcycle sales', '& export from Korea'],
    park: ['Yekaterina Park', 'Medical coordinator', 'Russian–Korean interpreter', 'Korean · Level 5'],
    host: ['Mikhail Kim', 'Event host in South Korea', 'Weddings and anniversaries'],
    visa: ['South Korean visas', 'Visa extensions and changes', 'Translation and in-person support'],
    pool: ['The 15th Ball', 'Billiard club in Seosan', 'Russian billiards and pool'],
    flowers: ['Flowers in Ansan', 'Custom bouquets'],
  },
  ko: {
    klondike: ["KLONDIKE","당구 클럽","화성 · 발안"],
    elina: ['엘리나', '한국 보험설계사'],
    moto: ['비탈리', '한국 오토바이', '판매 및 수출'],
    park: ['예카테리나 박', '의료 코디네이터', '러시아어 ↔ 한국어 통번역', '한국어 5급'],
    host: ['미하일 김', '한국 전역 행사 사회자', '결혼식 · 기념행사'],
    visa: ['한국 비자', '체류 기간 연장 · 자격 변경', '통번역 · 동행 서비스'],
    pool: ['15번 공', '서산 당구장', '러시아 당구 · 포켓볼'],
    flowers: ['안산 꽃집', '맞춤 꽃다발'],
  },
  zh: {
    klondike: ["KLONDIKE","台球俱乐部","华城 · 发安"],
    elina: ['埃莉娜', '韩国保险代理人'],
    moto: ['维塔利', '韩国摩托车', '销售与出口'],
    park: ['叶卡捷琳娜·朴', '医疗协调员', '俄韩双语翻译', '韩语 5 级'],
    host: ['米哈伊尔·金', '韩国活动主持人', '婚礼 · 周年庆典'],
    visa: ['韩国签证', '签证延期与变更', '翻译及陪同服务'],
    pool: ['15号球', '瑞山台球俱乐部', '俄式台球 · 美式台球'],
    flowers: ['安山花店', '定制花束'],
  },
};
