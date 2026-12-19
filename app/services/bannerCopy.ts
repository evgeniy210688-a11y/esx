type Copy = [headline: string, service: string, detail?: string];
type Campaign = 'host' | 'visa' | 'pool' | 'flowers';

export const bannerCopy: Record<'ru' | 'ko' | 'en' | 'zh', Record<Campaign, Copy>> = {
  ru: {
    host: ['Михаил Ким', 'Ведущий мероприятий', 'Свадьбы и юбилеи в Южной Корее'],
    visa: ['Визы в Южной Корее', 'Продление и смена визы', 'Переводы и сопровождение'],
    pool: ['Пятнадцатый шар', 'Бильярдный клуб в Сосане', 'Русский бильярд и пул'],
    flowers: ['Цветы в Ансане', 'Авторские букеты'],
  },
  en: {
    host: ['Mikhail Kim', 'Event host in South Korea', 'Weddings and anniversaries'],
    visa: ['South Korean visas', 'Visa extensions and changes', 'Translation and in-person support'],
    pool: ['The 15th Ball', 'Billiard club in Seosan', 'Russian billiards and pool'],
    flowers: ['Flowers in Ansan', 'Custom bouquets'],
  },
  ko: {
    host: ['미하일 김', '한국 전역 행사 사회자', '결혼식 · 기념행사'],
    visa: ['한국 비자', '체류 기간 연장 · 자격 변경', '통번역 · 동행 서비스'],
    pool: ['15번 공', '서산 당구장', '러시아 당구 · 포켓볼'],
    flowers: ['안산 꽃집', '맞춤 꽃다발'],
  },
  zh: {
    host: ['米哈伊尔·金', '韩国活动主持人', '婚礼 · 周年庆典'],
    visa: ['韩国签证', '签证延期与变更', '翻译及陪同服务'],
    pool: ['15号球', '瑞山台球俱乐部', '俄式台球 · 美式台球'],
    flowers: ['安山花店', '定制花束'],
  },
};
