import WorkInsurance from './WorkInsurance';
import SmoothArticle from './SmoothArticle';
import Link from 'next/link';
import {guidePath,type Lang} from './content';
import styles from './guide.module.css';

const questions=[
 '이 차를 가족이 운전해도 보장되나요?',
 '아이의 통원 치료와 입원에 각각 어떤 서류가 필요한가요?',
 '사망보험금은 누가 받고, 보장은 언제까지인가요?',
 '골절 진단비와 상해 후유장해 보험금은 각각 어떤 조건에서 지급되나요?',
 '크라운과 임플란트는 언제부터 보장되고, 치아 한 개당 보험금은 얼마인가요?'
];
const examples={
 ru:[
 ['Автострахование','За руль сядет кто-то из семьи?','Перед поездкой проверьте, кто может вести машину по вашему полису и какие есть ограничения по возрасту. Если водителя нужно добавить временно, уточните, с какого часа начнёт действовать изменение.','Действует ли страховка, если за рулём член семьи?'],
 ['Детское страхование','Ребёнку понадобилось лечение в клинике','Попросите сравнить обычный визит к врачу и госпитализацию. Узнайте, какую часть счёта оплачивает семья в каждом случае, что покрывает частный полис и какие справки взять до выписки.','Какие документы нужны для амбулаторного лечения ребёнка и для госпитализации?'],
 ['Страхование жизни','Как поддержать близких при потере кормильца?','Обсудите, сколько семье нужно на жильё, обучение детей и погашение долгов. Сравните срок страховой защиты и срок уплаты взносов. Проверьте, кто указан получателем выплаты в случае смерти застрахованного и какие исключения есть в договоре.','Кто получит выплату в случае смерти и до какого момента действует защита?'],
 ['Страхование от травм и несчастных случаев','Что делать, если после травмы остались ограничения?','Например, после перелома рука не восстановила подвижность. Проверьте отдельно выплату за диагноз «перелом» и выплату за стойкие последствия травмы (상해후유장해). Уточните, как по договору оценивают степень нарушения, когда проводят оценку и какие медицинские документы нужны.','При каких условиях платят за перелом и за стойкие последствия травмы?'],
 ['Стоматологическое страхование','Пломба, коронка или имплант — что оплатит страховка?','Попросите стоматолога составить план лечения с ценой каждой процедуры. Уточните у страховщика, какие процедуры входят в полис, сколько выплатят за один зуб и есть ли годовой лимит. Спросите, когда начинается покрытие, действует ли период сниженных выплат и что будет, если врач уже рекомендовал лечение до оформления полиса.','С какого момента покрываются коронки и импланты и сколько выплачивают за один зуб?']
 ],
 ko:[
 ['자동차보험','가족이 대신 운전한다면?','출발 전에 운전자 범위와 연령 제한을 확인하세요. 임시로 운전자를 추가한다면 보장이 시작되는 시각도 확인하세요.'],
 ['어린이보험','아이가 병원에 간다면?','외래 진료와 입원 시 본인부담금과 민간보험 보장을 비교하고 퇴원 전에 필요한 서류를 확인하세요.'],
 ['생명보험','가족의 생계를 어떻게 지킬까요?','주거비, 교육비와 대출 잔액을 고려하세요. 보장 기간과 납입 기간을 비교하고 사망보험금 수익자와 면책 사항을 확인하세요.'],
 ['상해보험','다친 뒤에도 움직임이 불편하다면?','골절 후 팔의 움직임에 제한이 남았다면 골절 진단비와 상해 후유장해 보장을 따로 확인하세요. 장해 평가 기준과 시점, 필요한 진단서를 문의하세요.'],
 ['치아보험','충전, 크라운, 임플란트 중 어떤 치료가 보장될까요?','치과에서 치료별 견적을 받아 보장 항목과 치아당 지급액, 연간 한도를 확인하세요. 면책기간과 감액기간, 가입 전 이미 치료를 권유받은 치아의 보장 여부도 문의하세요.']
 ],
 en:[
 ['Car insurance','Will a relative drive your car?','Check the permitted drivers and age limits before the journey. If you add a temporary driver, ask exactly when the change takes effect.','Am I covered if a family member drives?'],
 ['Children’s insurance','What if your child needs hospital care?','Compare a clinic visit with a hospital stay. Ask what you pay, what private insurance covers and which records to collect before discharge.','Which documents do I need for outpatient care and hospital admission for my child?'],
 ['Life insurance','How would your family manage without your income?','Consider housing, tuition and debts. Compare the coverage period with the premium payment period. Check the named death benefit recipient and exclusions.','Who receives the death benefit and when does coverage end?'],
 ['Accident and injury insurance','What if an injury leaves lasting limitations?','If arm movement remains limited after a fracture, check fracture and permanent impairment benefits separately. Ask how and when impairment is assessed and what medical records are required.','What conditions apply to fracture and permanent impairment benefits?'],
 ['Dental insurance','Fillings, crowns or implants — what does the policy cover?','Ask your dentist for an itemised estimate. Check which procedures qualify, the benefit per tooth and the annual limit. Ask about waiting periods, reduced benefits and treatment recommended before you took out the policy.','When does cover for crowns and implants start, and how much is paid per tooth?']
 ],
 zh:[
 ['汽车保险','家人要开您的车吗？','出发前请确认保单允许的驾驶人范围及年龄限制。临时增加驾驶人时，请确认具体生效时间。','家人开车时也有保障吗？'],
 ['儿童保险','孩子需要去医院怎么办？','比较门诊与住院时家庭自付的费用，确认商业保险的保障范围，以及出院前需要领取的证明。','孩子门诊和住院分别需要哪些材料？'],
 ['人寿保险','家庭失去主要收入来源怎么办？','考虑住房、子女教育和债务支出。比较保障期限与缴费期限，核实身故保险金受益人及免责条款。','身故保险金由谁领取？保障到什么时候？'],
 ['意外伤害保险','受伤后活动仍受限怎么办？','如果骨折后手臂活动仍然受限，请分别确认骨折确诊和意外伤残保障，了解伤残评定标准、评定时间和所需医疗证明。','骨折和意外伤残分别在什么条件下赔付？'],
 ['牙科保险','补牙、牙冠和种植牙，哪些可以理赔？','请牙医列出各项治疗费用，向保险公司确认保障项目、每颗牙的赔付金额和年度上限。询问等待期、赔付比例降低的期限，以及投保前已经建议治疗的牙齿是否在保障范围内。','牙冠和种植牙从什么时候开始有保障？每颗牙赔付多少？']
 ]
};
export default function InsuranceCases({lang}:{lang:Lang}){
 return <section className={styles.cases}>
  <h2>{{ru:'Страхование в повседневной жизни',ko:'생활 속 보험',en:'Insurance in everyday life',zh:'日常生活中的保险'}[lang]}</h2>
  <div>{examples[lang].map(([title,lead,body,translation],i)=>
   <SmoothArticle key={title} summary={<><strong>{title}</strong><span>{lead}</span></>}>
    <p>{body}</p>
    <blockquote><b lang="ko">{questions[i]}</b>{translation}</blockquote>
    {(i<2||i===4)&&<Link href={guidePath(lang,i===0?'car':i===1?'children':'dental')}>{{ru:'Подробнее',ko:'자세히 보기',en:'Learn more',zh:'了解更多'}[lang]} →</Link>}
   </SmoothArticle>)}<WorkInsurance lang={lang}/></div>
 </section>
}
