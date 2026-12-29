import type {Lang} from './content';
import styles from './guide.module.css';

const copy = {
 ru:[
  'Чем полезно частное медицинское страхование?',
  'Возврат части расходов на лечение',
  'После визита к врачу, лечения в стационаре или покупки лекарств по рецепту можно подать заявление на возмещение. Если полис покрывает эти расходы, страховая компания вернёт часть уплаченной суммы с учётом вашей доли расходов и лимитов по договору.',
  'Выплата при заболевании',
  'Некоторые полисы предусматривают отдельную выплату при подтверждении диагноза, например онкологического заболевания. Сумма такой выплаты зависит от условий договора и может отличаться от стоимости лечения.',
  'Подробности можно узнать у специалистов по страхованию. Они помогут проверить, какие заболевания покрывает полис, когда начинает действовать защита и какие документы нужны для выплаты.',
  'Выбрать специалиста'
 ],
 ko:[
  '민간 의료보험은 어떤 도움이 될까요?',
  '실제로 낸 의료비의 일부 보상',
  '외래 진료, 입원 치료 또는 처방약 구입 후 실손보험금을 청구할 수 있습니다. 약관상 보장되는 의료비는 자기부담금을 제외하고 보장 한도 내에서 지급됩니다.',
  '질병 진단 시 받는 보험금',
  '일부 보험은 암 등 약관에서 정한 질병으로 진단이 확정되면 별도의 진단비를 지급합니다. 진단비는 계약 조건에 따라 정해지며 실제 치료비와 다를 수 있습니다.',
  '보장 대상 질병과 보장 개시일, 보험금 청구에 필요한 서류는 보험 상담사에게 자세히 문의하세요.',
  '보험 상담사 찾기'
 ],
 en:[
  'How can private health insurance help?',
  'Get some of your medical costs back',
  'After a doctor’s visit, hospital stay or prescription purchase, you can submit a claim. If your policy covers those expenses, the insurer can reimburse part of what you paid, subject to your share of the costs and policy limits.',
  'A payment after diagnosis',
  'Some policies provide a separate benefit for a confirmed diagnosis of a covered illness, such as cancer. The policy sets the benefit amount, which may differ from your treatment costs.',
  'An insurance advisor can explain which conditions are covered, when coverage starts and which documents you need to make a claim.',
  'Find an advisor'
 ],
 zh:[
  '商业医疗保险有什么好处？',
  '报销部分医疗费用',
  '门诊、住院或购买处方药后，可以申请理赔。对于保单承保的费用，保险公司会扣除个人应承担的部分，在保额范围内报销。',
  '确诊疾病后可获赔付',
  '部分保险在确诊合同约定的疾病（如癌症）后，可另行给付诊断保险金。给付金额取决于合同条款，可能与实际治疗费用不同。',
  '如需了解承保疾病、保障生效时间和理赔所需材料，请咨询保险顾问。',
  '查找保险顾问'
 ]
};

export default function InsuranceBenefits({lang}:{lang:Lang}){
 const [title,costs,refund,diagnosis,payment,help,action]=copy[lang];
 return <section className={styles.benefits}>
  <h2>{title}</h2>
  <div><h3>{costs}</h3><p>{refund}</p></div>
  <div><h3>{diagnosis}</h3><p>{payment}</p></div>
  <p>{help} <a href="#advisors">{action} ↓</a></p>
 </section>;
}
