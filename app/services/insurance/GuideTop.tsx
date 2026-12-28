import {RevealTop} from '../ServicesBackToTop';
import type {Lang} from './content';

export default function GuideTop({lang}:{lang:Lang}){
 return <RevealTop lang={lang}/>;
}
