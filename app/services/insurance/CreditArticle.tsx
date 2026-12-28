import Image from 'next/image';
import type {Lang} from './content';
import styles from './guide.module.css';

const copy={
 ru:['Деньги в Корее','Чем удобна кредитная карта в Корее?','Как разделить крупную покупку на несколько платежей и понять, окупятся ли скидки.','Холодильник за 600 000 вон','Если магазин и ваша карта предлагают три месяца без процентов и комиссий, вы заплатите по 200 000 вон в месяц. На кассе 일시불 означает оплату одной суммой, 할부 — рассрочку. Проверьте, что именно для вашей карты и выбранного срока указано 무이자 할부. Обычная рассрочка может стоить дороже.','Можно ли по этой карте оформить рассрочку на три месяца без процентов?','Скидки на привычные покупки','Одни карты дают скидки в кафе и круглосуточных магазинах, другие — при оплате связи. Посмотрите, где вы чаще всего платите. Проверьте минимальную сумму трат за прошлый месяц (전월 실적) и месячный лимит скидки (할인 한도).','Сколько останется после оплаты обслуживания?','Если экономить по 3 000 вон каждый месяц, за год получится 36 000 вон. При годовой плате (연회비) 20 000 вон останется 16 000 вон экономии, если нет других комиссий. Это пример расчёта. Перед покупкой проверьте дату списания и сумму к оплате.','Условия рассрочки','Пример тарифов'],
 en:['Money in Korea','What makes a credit card useful in Korea?','Split a large purchase into payments and see whether everyday discounts cover the annual fee.','A ₩600,000 refrigerator','If your card and the store offer three months with no interest or fees, you pay ₩200,000 a month. At checkout, 일시불 means a single payment and 할부 means instalments. Check that 무이자 할부 applies to your card and chosen term. Regular instalments may cost extra.','Can I pay with this card in three interest-free instalments?','Discounts on everyday spending','Some cards offer café and convenience store discounts, others reduce your phone bill. Check eligible merchants, the previous month’s spending requirement (전월 실적) and monthly discount cap (할인 한도).','Do the savings cover the fee?','Saving ₩3,000 each month adds up to ₩36,000 a year. With a ₩20,000 annual fee (연회비), that leaves ₩16,000 before any other charges. This is an example. Check the payment date and amount due before buying.','Instalment terms','Example fees'],
 ko:['한국 생활 금융','한국에서 신용카드는 언제 유용할까요?','큰 지출을 나누어 내는 방법과 할인 혜택이 연회비보다 큰지 계산하는 법을 알아보세요.','60만 원짜리 냉장고를 산다면','매장과 카드사가 3개월 무이자 할부를 제공하고 별도 수수료가 없다면 매달 20만 원씩 냅니다. 한 번에 결제하려면 일시불을 선택하세요. 일반 할부에는 수수료가 붙을 수 있으니 내 카드와 할부 기간이 무이자 대상인지 확인하세요.','계산대에서 이렇게 물어보세요.','자주 쓰는 곳에서 받는 할인','카드에 따라 카페나 편의점, 통신 요금 할인 혜택이 있습니다. 자주 이용하는 가맹점이 포함되는지, 전월 실적 기준과 월 할인 한도는 얼마인지 확인하세요.','연회비를 빼면 얼마나 절약될까요?','예를 들어 매달 3천 원씩 할인받으면 1년에 3만 6천 원입니다. 연회비가 2만 원이고 다른 수수료가 없다면 실제 절약액은 1만 6천 원입니다. 구매 전에 결제일과 결제 예정 금액도 확인하세요.','할부 안내','카드 혜택 예시'],
 zh:['韩国生活理财','在韩国用信用卡有哪些便利？','了解大额消费如何分期付款，以及日常优惠能否抵消年费。','一台60万韩元的冰箱','如果商家和发卡机构提供三期免息且不收手续费，每月需支付20万韩元。结账时，일시불 表示一次付清，할부 表示分期付款。普通分期可能收取手续费，请确认您的卡和所选期数适用 무이자 할부（免息分期）。','这张卡可以分三期免息付款吗？','日常消费优惠','部分信用卡提供咖啡店、便利店或话费折扣。请确认常去的商户是否参加活动，并查看上月消费门槛（전월 실적）和每月优惠上限（할인 한도）。','扣除年费后能省多少？','举例来说，每月节省3千韩元，一年共节省3万6千韩元。扣除2万韩元年费（연회비），若无其他费用，实际节省1万6千韩元。购买前请确认还款日期和应还金额。','分期条款','费用示例']
};
export default function CreditArticle({lang}:{lang:Lang}){
 const [tag,title,lead,purchase,example,phrase,discounts,conditions,fee,math,terms,rates]=copy[lang];
 return <details className={styles.credit} id="credit-card">
  <summary><span><small>{tag}</small><strong>{title}</strong>{lead}</span>
   <Image src="/services/korean-credit-card.png" width={1536} height={1024} sizes="(max-width:720px) 90vw, 450px" alt=""/>
   <i aria-hidden="true">+</i>
  </summary>
  <article>
   <h3>{purchase}</h3><p>{example}</p>
   <blockquote>{lang==='ko'&&phrase}<b lang="ko">이 카드로 3개월 무이자 할부가 되나요?</b>{lang!=='ko'&&phrase}</blockquote>
   <h3>{discounts}</h3><p>{conditions}</p>
   <h3>{fee}</h3><p>{math}</p>
   <footer>Shinhan Card · <a href="https://www.shinhancard.com/pconts/html/benefit/info/CONFM50046/CONFM50046R01.html">{terms} ↗</a><a href="https://www.shinhancard.com/pconts/html/card/apply/credit/1187937_2207.html">{rates} ↗</a></footer>
  </article>
 </details>
}
