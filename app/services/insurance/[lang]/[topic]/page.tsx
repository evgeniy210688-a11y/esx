import {notFound,redirect} from 'next/navigation';
import {connection} from 'next/server';
import {getPublishedServices} from '@/lib/service-live';
import {directoryTopics,topicListings} from '@/lib/directory-topics';
import {languages,topics,guidePath} from '../../content';
import Guide,{insuranceMetadata} from '../../Guide';

type Props={params:Promise<{lang:string;topic:string}>};
async function route(params:Props['params']){
 const input=await params;
 const lang=languages.find(l=>l===input.lang),topic=topics.find(k=>k===input.topic);
 if(!lang||!topic)notFound();
 if(lang==='ru'&&topic==='overview')redirect(guidePath(lang,topic));
 return {lang,topic};
}
export async function generateMetadata({params}:Props){
 const {lang,topic}=await route(params);
 return insuranceMetadata(lang,topic);
}
export default async function Page({params}:Props){
 const {lang,topic}=await route(params);
 await connection();
 const insurance=directoryTopics.find(t=>t.slug==='insurance')!;
 return <Guide lang={lang} topic={topic} listings={topicListings(insurance,await getPublishedServices())}/>;
}
