import type {Lang} from './content';
import SmoothArticle from './SmoothArticle';
import styles from './guide.module.css';

const terms=['골절진단비','상해수술비','상해입원일당','상해후유장해','질병수술비'];
const copy={
 ru:{
  title:'Страхование при физической работе',
  lead:'Что проверить в полисе, если вы работаете на заводе, стройке или складе?',
  intro:'Если травма или болезнь помешает вам работать, какие выплаты вы сможете получить? Найдите в частном страховом договоре пять пунктов и проверьте, какие из них входят в ваш полис.',
  benefits:['Выплата при подтверждённом переломе','Выплата за операцию из-за травмы','Выплата за каждый покрываемый день в стационаре после травмы','Выплата при стойких последствиях травмы','Выплата за операцию в связи с заболеванием'],
  note:'Страхование от производственных рисков (산재보험) касается травм и заболеваний, связанных с работой. По частному полису основания для выплаты, ограничения и суммы определяет договор.',
  ask:'Опишите специалисту свою профессию и задачи, например работу на высоте или перенос тяжестей. Уточните, какие риски покрывает ваш полис, сколько дней госпитализации оплачивается и какие исключения действуют.'
 },
 ko:{
  title:'육체노동과 보험',lead:'공장, 건설 현장, 물류 창고에서 일한다면 무엇을 확인해야 할까요?',
  intro:'부상이나 질병으로 일하기 어려워질 때 어떤 보험금을 받을 수 있을까요? 민간보험 증권에서 다음 다섯 가지 보장이 포함되어 있는지 확인하세요.',
  benefits:['골절 진단이 확정된 경우','상해로 수술을 받은 경우','상해로 입원했을 때 보장 대상 일수에 따른 일당','상해 치료 후 장해가 남은 경우','질병으로 수술을 받은 경우'],
  note:'산재보험은 업무와 관련된 부상이나 질병을 다룹니다. 민간보험의 지급 요건과 한도, 보험금은 계약에 따라 달라집니다.',
  ask:'보험 상담사에게 직업과 고소 작업, 중량물 운반 등 실제 업무를 설명하고 보장 범위, 입원 일당 지급 일수와 면책 사항을 확인하세요.'
 },
 en:{
  title:'Insurance for physical work',lead:'What should you check if you work in a factory, on a construction site or in a warehouse?',
  intro:'If an injury or illness keeps you from working, what benefits could you claim? Look for these five terms in your private policy and check which benefits you have.',
  benefits:['Payment for a confirmed fracture','Surgery following an injury','Daily benefit for eligible hospital days after an injury','Lasting impairment after an injury','Surgery due to illness'],
  note:'Industrial accident insurance (산재보험) addresses work-related injuries and illnesses. Your private policy sets its own payment conditions, limits and benefit amounts.',
  ask:'Tell an insurance advisor your occupation and actual duties, such as working at height or lifting heavy loads. Ask which risks are covered, how many hospital days qualify and what exclusions apply.'
 },
 zh:{
  title:'体力劳动者的保险保障',lead:'在工厂、建筑工地或仓库工作，需要核对哪些条款？',
  intro:'如果因受伤或生病无法工作，您可以获得哪些赔付？在商业保险合同中查找以下五项，确认哪些已纳入保障。',
  benefits:['骨折确诊保险金','意外伤害手术保险金','因意外伤害住院，按符合条件的天数领取住院津贴','意外伤害导致的永久伤残保险金','疾病手术保险金'],
  note:'工伤保险（산재보험）针对与工作有关的伤害和疾病。商业保险的赔付条件、限额和金额以合同为准。',
  ask:'请向保险顾问说明职业和实际工作内容，例如高空作业或搬运重物，并确认承保风险、住院津贴天数及免责条款。'
 }
};

export default function WorkInsurance({lang}:{lang:Lang}){
 const t=copy[lang];
 return <SmoothArticle id="work-insurance" summary={<><strong>{t.title}</strong><span>{t.lead}</span></>}>
  <p>{t.intro}</p>
  <dl className={styles.workTerms}>{terms.map((term,i)=><div key={term}><dt lang="ko">{term}</dt><dd>{t.benefits[i]}</dd></div>)}</dl>
  <p>{t.note}</p>
  <blockquote>{t.ask}</blockquote>
 </SmoothArticle>;
}
