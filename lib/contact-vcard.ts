import {companyPhones} from '@/lib/service-media';
import {serviceProfilePath} from '@/lib/service-profile-path';
import type {ServiceListing} from '@/lib/service-directory';

function clean(s:string){
  return s.replace(/\\/g,'\\\\').replace(/\r\n?|\n/g,'\\n').replace(/[,;]/g,'\\$&');
}
export function card(data:ServiceListing, compact=false){
  const name=clean(data.name);
  const phones=companyPhones(data).filter(p=>p.type!=='fax');
  return ['BEGIN:VCARD','VERSION:3.0','N:'+name+';;;;','FN:'+name,
    data.represented_company && !compact ? 'ORG:'+clean(data.represented_company) : '',
    ...(compact?phones.slice(0,1):phones).map(p=>'TEL;TYPE='+(p.type==='mobile'?'CELL':'WORK')+':'+clean(p.number)),
    data.email && (!compact||!phones.length)?'EMAIL:'+clean(data.email):'',
    data.address && !compact?'ADR;TYPE=WORK:;;'+clean(data.address)+';;;;':'',
    'URL:https://www.88esx.com'+serviceProfilePath(data.id),'END:VCARD'].filter(Boolean).join('\r\n')+'\r\n';
}
