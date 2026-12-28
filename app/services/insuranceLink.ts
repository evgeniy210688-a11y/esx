import type { InterfaceLanguage } from './serviceLabels';

export const insuranceNames = {ru:'Страхование',ko:'보험',zh:'保险',en:'Insurance',kk:'Сақтандыру',km:'ធានារ៉ាប់រង',uz:'Sug‘urta',tr:'Sigorta',vi:'Bảo hiểm'};
export function insuranceURL(lang:InterfaceLanguage){
 return lang==='ru'?'/services/category/insurance':'/services/insurance/'+(lang==='ko'||lang==='zh'?lang:'en')+'/overview';
}
