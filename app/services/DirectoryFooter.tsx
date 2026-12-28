'use client';
import {serviceLabels,type InterfaceLanguage} from './serviceLabels';
import {useMobileDirectory} from './useMobileDirectory';
import './directory-footer.css';
import LegalLinks from '@/app/LegalLinks';
import { trademarkNotice } from '@/lib/trademark-notice';
import DirectoryLinks from './DirectoryLinks';
export default function DirectoryFooter({language}:{language:InterfaceLanguage}){
 const mobile=useMobileDirectory();
 const t=serviceLabels[language];
 return <footer lang={language} className="services-footer directory-bottom"><DirectoryLinks lang={language} mobile={mobile}/><p className="services-footer-slogan">{{kk:'Біз іздейміз, сіз таңдайсыз.',km:'យើងស្វែងរក អ្នកជ្រើសរើស។',ru:'Мы ищем — вы просто выбираете.',en:'We search — you simply choose.',ko:'저희가 찾고, 여러분은 선택만 하세요.',uz:'Biz izlaymiz — siz faqat tanlaysiz.',zh:'我们寻找，您只需选择。',vi:'Chúng tôi tìm kiếm — bạn chỉ cần lựa chọn.',tr:'Biz arıyoruz — siz sadece seçiyorsunuz.'}[language]}</p>ESX · {t[34]}<LegalLinks language={language} /><p className="trademark-notice">{trademarkNotice[language]}</p><p className="services-footer-description">{t[6]}</p></footer>;
}
