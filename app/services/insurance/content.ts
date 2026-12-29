export const languages = ['ru','ko','en','zh'] as const;
export type Lang = typeof languages[number];
export const topics = ['overview','medical','foreigners','russian-agents','car','children','dental','cancer'] as const;
export type Topic = typeof topics[number];
export const languageNames = {ru:'Русский',ko:'한국어',en:'English',zh:'中文'};
export const ui = {
 ru:['Справочник','Страхование','Выберите тему','Вопросы и ответы','Источники','Специалисты','Языки обслуживания','Открыть профиль','Информация для подготовки к консультации. Уточняйте покрытие и исключения в договоре.','Сначала показаны профили с выбранным языком обслуживания.','Все специалисты по страхованию'],
 ko:['생활 정보','보험','주제 선택','자주 묻는 질문','참고 자료','상담사','상담 언어','프로필 보기','상담 준비를 위한 안내입니다. 보장 범위와 면책 사항은 약관에서 확인하세요.','선택한 언어로 상담 가능한 프로필이 먼저 표시됩니다.','모든 보험 상담사'],
 en:['Directory','Insurance','Explore by topic','Questions and answers','Sources','Advisors','Service languages','View profile','Use this guide to prepare for a consultation. Check the policy for coverage and exclusions.','Profiles offering service in your selected language appear first.','All insurance advisors'],
 zh:['服务目录','保险','选择主题','常见问题','参考资料','顾问','服务语言','查看详情','本指南供咨询前参考。保障范围和免责条款以保险合同为准。','优先显示提供所选语言服务的顾问。','全部保险顾问']
};
// Heading, summary and two question/answer pairs for each guide.
export const guides: Record<Lang,Record<Topic,[string,string,string,string,string,string]>> = {
ru:{
 overview:['Страховка в Южной Корее','Как выбрать частную страховку в Корее? Сравните условия медицинского страхования, автострахования и защиты от травм. Найдите русскоязычного специалиста в своём городе.',
 'С чего начать, если я недавно переехал в Корею?','Для медицинской страховки сначала проверьте свой статус в Национальной службе медицинского страхования (NHIS). Подготовьте сведения о визе и трудоустройстве. Для частного полиса составьте список расходов, которые хотите покрыть.',
 'Как сравнить два предложения?','Запросите условия обоих полисов. Выпишите рядом ежемесячный взнос, срок оплаты, лимит выплат и исключения. Попросите обоих консультантов разобрать один и тот же пример расходов.'],
 medical:['Медицинская страховка в Южной Корее','Чем отличается государственное медицинское страхование NHIS от частного полиса и как сравнить расходы на лечение.',
 'У меня уже есть NHIS. Что уточнить перед покупкой частного полиса?','Возьмите пример счёта из клиники. Попросите показать, какую сумму оплачивает NHIS, что остаётся пациенту и какую часть этих расходов может возместить частный страховщик по договору.',
 'Какие вопросы задать про обследования?','Назовите конкретное обследование. Уточните условия для амбулаторного приёма и госпитализации, собственную долю расходов, годовой лимит и документы для заявления.'],
 foreigners:['Страховка для иностранцев в Корее','Как уточнить статус в NHIS после переезда, подготовиться к консультации и проверить условия для членов семьи.',
 'Что сообщить при обращении в NHIS?','Уточните категорию визы, дату въезда и дату начала работы. Спросите, зарегистрированы ли вы через работодателя или самостоятельно, с какой даты действует покрытие и где проверить взносы.',
 'Можно ли включить семью?','Уточните у NHIS условия для каждого члена семьи. Попросите список документов о родстве и требования к их переводу и заверению. Для частного страхования запросите отдельные условия на каждого человека.'],
 'russian-agents':['Русскоязычные страховые агенты в Южной Корее','Здесь собраны профили, в которых указан русский язык обслуживания. Сравните специализации, города и способы связи.',
 'Что написать консультанту?','«Здравствуйте! Я живу в Корее и хочу обсудить страховку на русском языке. Какие программы вы представляете? Можете прислать пример расчёта и условия на корейском с пояснениями на русском?»',
 'Как проверить, что я правильно понял условия?','Попросите отметить в корейском договоре пункты о выплатах, исключениях и продлении. Узнайте, кто поможет подать заявление, если понадобится выплата.'],
 car:['Страхование автомобиля в Южной Корее','Какие вопросы задать до покупки автомобиля, как сравнить полисы и проверить, кто может управлять машиной.',
 'Что проверить до первой поездки?','В Корее действует обязательное страхование ответственности владельцев автомобилей. Уточните требования для вашего транспорта, дату и время начала действия договора. Проверьте, указан ли нужный круг водителей.',
 'Как сравнить стоимость полисов?','Запросите расчёты для одинакового автомобиля и состава водителей. Сопоставьте лимиты ответственности, покрытие ущерба своей машине и сумму, которую придётся заплатить самостоятельно.'],
 children:['Страхование детей в Южной Корее','Что спросить о медицинской страховке ребёнка, обращении в клинику и оформлении выплат родителем.',
 'Как проверить, застрахован ли ребёнок?','Уточните в NHIS статус ребёнка и дату начала покрытия. Если ребёнок недавно родился или приехал в Корею, спросите, какие документы ещё нужно предоставить.',
 'Как оценить частную страховку для ребёнка?','Попросите разобрать два случая — приём у педиатра и госпитализацию после травмы. Узнайте ограничения по возрасту, сроки ожидания и какие документы нужны родителю для подачи заявления.'],
 dental:["Стоматологическая страховка в Южной Корее", "Как проверить, оплатит ли страховка пломбу, коронку или имплант в Корее. Разбираем смету клиники и условия договора до начала лечения.", "Входит ли коронка в страховку на зубы?", "Найдите в договоре 크라운 и проверьте материал, причину лечения и лимит на один зуб. Отдельно спросите о замене старой коронки.", "Что делать, если зуб уже удалён?", "Покажите страховщику дату удаления и план протезирования. Попросите письменно уточнить, имеет ли значение дата потери зуба и покрывается ли установка импланта."],
 cancer:['Страхование от рака в Южной Корее','Как прочитать условия онкологического страхования и сравнить выплату при диагнозе с возмещением расходов на лечение.',
 'Какие диагнозы учитывает договор?','Попросите показать определения и классификацию заболеваний в условиях полиса. Уточните, различаются ли выплаты при ранних стадиях и отдельных видах опухолей и какой документ подтверждает диагноз.',
 'Когда и сколько может выплатить страховая компания?','Запросите пример расчёта для первого года и последующих лет. Спросите о периоде ожидания, сниженных выплатах, повторном диагнозе и о том, зависит ли сумма от фактических расходов.']
},
ko:{
 overview:['한국에서 보험 알아보기','보험 종류를 비교하고 지역과 상담 언어에 맞는 담당자를 찾아보세요. 주제별로 가입 전에 확인할 질문을 정리했습니다.',
 '한국에 막 도착했다면 어디서 시작하나요?','국민건강보험공단에서 자격을 먼저 확인하세요. 체류 자격과 직장 정보를 준비하고 민간보험으로 대비하고 싶은 지출을 정리하세요.',
 '두 상품을 어떻게 비교하나요?','같은 사례를 기준으로 월 보험료, 납입 기간, 보장 한도와 면책 사항을 약관에서 나란히 비교하세요.'],
 medical:['한국의 건강보험과 민간 의료보험','국민건강보험과 민간보험의 차이를 알아보고 진료 후 본인부담금을 비교해 보세요.',
 '건강보험이 있어도 무엇을 확인해야 하나요?','진료비 영수증을 예로 들어 공단 부담금과 환자 부담금을 구분하고 민간보험에서 지급 가능한 금액을 물어보세요.',
 '검사 비용은 어떻게 확인하나요?','검사명을 알려주고 통원과 입원 시 각각의 자기부담금, 연간 한도 및 청구 서류를 확인하세요.'],
 foreigners:['외국인을 위한 한국 보험 안내','입국 후 건강보험 자격과 가족의 가입 조건을 확인하는 방법입니다.',
 '공단에 무엇을 문의하나요?','체류 자격, 입국일과 입사일을 준비하세요. 직장가입자 또는 지역가입자 여부, 자격 취득일과 보험료 확인 방법을 문의하세요.',
 '가족도 함께 가입할 수 있나요?','가족별 피부양자 요건과 가족관계 증빙 서류의 번역 및 인증 요건을 확인하세요. 민간보험은 가족별 가입 조건을 따로 요청하세요.'],
 'russian-agents':['한국의 러시아어 보험 상담사','러시아어 상담이 가능하다고 표시한 상담사입니다. 지역과 연락 방법을 비교하세요.',
 '첫 문의는 어떻게 하나요?','“러시아어 상담을 원합니다. 어떤 보험사 상품을 취급하시나요? 견적과 한국어 약관을 러시아어 설명과 함께 받을 수 있을까요?”',
 '상담 내용을 어떻게 확인하나요?','지급 사유, 면책 사항, 갱신 조건을 한국어 약관에서 표시해 달라고 하세요. 보험금 청구 지원 여부도 확인하세요.'],
 car:['한국 자동차보험 가입 안내','차량 구입 전 의무보험과 운전자 범위, 보장 한도를 확인하세요.',
 '첫 운전 전에 무엇을 확인하나요?','자동차 보유자는 의무보험 가입 대상입니다. 차량별 요건과 보장 개시 시각, 운전 가능한 사람의 범위를 확인하세요.',
 '견적은 어떻게 비교하나요?','같은 차량과 운전자 조건으로 대물 배상 한도, 자기차량손해 보장과 자기부담금을 비교하세요.'],
 children:['한국 어린이보험 안내','자녀의 건강보험 자격부터 병원 이용과 부모의 보험금 청구까지 확인할 사항입니다.',
 '자녀의 가입 여부는 어떻게 확인하나요?','국민건강보험공단에 자격과 보장 시작일을 문의하세요. 출생이나 입국 직후라면 필요한 추가 서류도 확인하세요.',
 '어린이보험 비교 기준은 무엇인가요?','소아과 진료와 사고 입원을 예로 들어 연령 제한, 대기 기간, 보호자의 청구 서류를 물어보세요.'],
 dental:["한국 치아보험 가입 안내", "충전, 크라운, 임플란트 치료 전 견적서와 보험 약관을 비교하는 방법입니다.", "크라운도 보장되나요?", "약관에서 재료와 치료 원인, 치아당 한도를 확인하고 기존 크라운 교체도 가능한지 물어보세요.", "이미 발치했다면요?", "발치일과 치료 계획을 보험사에 알리고 임플란트 보장 여부를 서면으로 확인하세요."],
 cancer:['한국 암보험 비교 안내','진단비와 치료비 보장 조건을 구분하고 약관에 따른 보험금 산정 방법을 알아보세요.',
 '어떤 진단이 보장되나요?','약관의 질병 분류와 진단 확정 기준을 확인하세요. 초기 단계나 암 종류에 따라 금액이 다른지 물어보세요.',
 '언제 얼마를 받을 수 있나요?','가입 첫해와 이후의 지급 예시를 요청하세요. 면책 기간, 감액 기간, 재진단 조건과 실제 치료비 연동 여부를 확인하세요.']
},
en:{
 overview:['Insurance in South Korea','Compare insurance options and find advisors by city and service language. Each guide includes questions to ask before you sign.',
 'I just moved to Korea. Where do I start?','Check your enrollment with the National Health Insurance Service (NHIS). Have your visa and employment details ready. List the expenses you want private insurance to cover.',
 'How can I compare two quotes?','Ask both advisors to use the same example. Compare monthly premiums, payment periods, benefit limits and exclusions in the written terms.'],
 medical:['Health insurance in South Korea','Compare National Health Insurance and private medical policies using an example of an actual clinic bill.',
 'What if I already have NHIS coverage?','Ask the advisor to mark what NHIS pays and what you pay on a sample bill. Then ask which of your costs the private policy would reimburse.',
 'What should I ask about tests?','Name the test and compare outpatient and inpatient terms. Ask about your share, annual limits and documents required for a claim.'],
 foreigners:['Insurance for foreigners in South Korea','Check your NHIS enrollment after moving to Korea and find out what documents your family may need.',
 'What should I tell NHIS?','Have your visa status, arrival date and employment start date ready. Ask about workplace or individual enrollment, the effective date and where to check contributions.',
 'Can my family join?','Check dependent eligibility for each person with NHIS. Ask about proof of relationship, translations and certification. Request separate private coverage terms for each person.'],
 'russian-agents':['Russian-speaking insurance advisors in Korea','These profiles list Russian as a service language. Compare locations, specialties and contact options.',
 'How can I start the conversation?','Try this message in Russian. “Здравствуйте! Можно обсудить страховку на русском? Какие компании вы представляете?” It asks for a Russian consultation and which insurers the advisor represents.',
 'How can I confirm what I understood?','Ask the advisor to highlight benefits, exclusions and renewal terms in the Korean contract. Check who can help you file a claim.'],
 car:['Car insurance in South Korea','Check compulsory cover, who may drive and how to compare quotes before buying a car.',
 'What should I check before driving?','Korea requires compulsory liability insurance for vehicle owners. Check the requirements for your vehicle, when the policy starts and which drivers it covers.',
 'How do I compare prices?','Use the same car and drivers for both quotes. Compare liability limits, cover for damage to your car and the amount you pay yourself.'],
 children:['Insurance for children in South Korea','Check your child’s health coverage and prepare questions about visits, hospital stays and claims.',
 'How can I check enrollment?','Ask NHIS to confirm your child’s status and effective date. After a birth or arrival in Korea, check if any documents are outstanding.',
 'How should I compare private policies?','Ask about a pediatric visit and admission after an injury. Check age limits, waiting periods and what a parent must submit to claim.'],
 dental:["Dental insurance in South Korea", "Compare a dental estimate with policy terms for fillings, crowns and implants before treatment.", "Is a crown covered?", "Check materials, the reason for treatment and the limit per tooth. Ask separately about replacing an existing crown.", "What if the tooth has already been removed?", "Give the insurer the extraction date and treatment plan. Ask for written confirmation of whether the implant qualifies."],
 cancer:['Cancer insurance in South Korea','Compare a diagnosis benefit with reimbursement of treatment costs and check how the policy defines eligible diagnoses.',
 'Which diagnoses count?','Ask to see the classification and definitions in the policy. Check whether early stages or certain cancers have different benefits and what evidence is required.',
 'When and how much could the policy pay?','Request examples for year one and later years. Ask about waiting periods, reduced benefits, repeat diagnoses and whether payments depend on actual costs.']
},
zh:{
 overview:['韩国保险指南','按城市和服务语言查找保险顾问，比较不同保障。每个主题都列出了签约前可以向顾问提出的问题。',
 '刚到韩国，应该先做什么？','准备好签证和工作信息，向韩国国民健康保险公团（NHIS）确认参保状态。再列出希望通过商业保险承担的费用。',
 '如何比较两份方案？','请两位顾问用同一案例说明赔付情况，对照条款比较每月保费、缴费期限、赔付上限和免责条款。'],
 medical:['韩国医疗保险与商业健康险','通过一份诊疗账单，了解国民健康保险和商业医疗保险的区别以及自己的负担。',
 '已经有国民健康保险，还要了解什么？','请顾问在账单上标出公团承担和个人自付的部分，再说明商业保险按合同可以报销哪些费用。',
 '检查费用如何确认？','说出具体检查项目，分别询问门诊和住院时的自付比例、年度限额和理赔材料。'],
 foreigners:['外国人在韩国如何参保','了解入境后如何查询健康保险资格，以及为家人办理手续前需要准备的材料。',
 '向公团咨询时需要哪些信息？','准备签证类型、入境日期和入职日期。确认是单位参保还是地区参保，询问生效日期和保费查询方式。',
 '家人能一起参保吗？','向公团逐一确认家属资格、亲属关系证明和翻译认证要求。商业保险请分别索取每位家人的投保条件。'],
 'russian-agents':['韩国俄语保险顾问','以下顾问在资料中注明可提供俄语服务。您可以查看所在城市、业务范围和联系方式。',
 '如何用俄语发起咨询？','可以发送“Здравствуйте! Можно обсудить страховку на русском? Какие компании вы представляете?”，询问能否用俄语沟通，以及顾问代理哪些保险公司。',
 '怎样确认自己理解了合同？','请顾问在韩文合同中标出赔付条件、免责条款和续保规定，并确认谁能协助理赔。'],
 car:['韩国汽车保险指南','购车前了解强制保险、允许驾驶的人员范围以及比较报价的方法。',
 '开车前应确认什么？','韩国要求机动车持有人投保强制责任保险。请核实车辆适用的要求、保单生效时间和驾驶人范围。',
 '如何比较报价？','以相同车辆和驾驶人条件询价，再比较责任险限额、自车损失保障和自付金额。'],
 children:['韩国儿童保险指南','核实孩子的参保状态，了解门诊、住院和家长申请理赔时需要确认的问题。',
 '如何确认孩子已参保？','向国民健康保险公团查询资格和生效日期。如果孩子刚出生或刚入境，请确认还需补交哪些材料。',
 '如何比较儿童商业保险？','请顾问以儿科门诊和意外受伤住院为例，说明年龄限制、等待期和家长理赔所需材料。'],
 dental:["韩国牙齿保险指南", "治疗前如何将补牙、牙冠和种植牙的报价与保险条款逐项核对。", "牙冠在保障范围内吗？", "请核对材料、治疗原因和每颗牙的限额，并单独询问更换旧牙冠的条件。", "已经拔牙怎么办？", "请向保险公司提供拔牙日期和治疗计划，要求书面确认种植牙是否符合赔付条件。"],
 cancer:['韩国癌症保险指南','比较确诊给付和治疗费用报销，了解如何核对保险合同中的疾病定义。',
 '哪些诊断符合赔付条件？','请查看合同中的疾病分类和确诊标准。询问早期病变及不同癌种的赔付是否不同，需要哪些诊断证明。',
 '什么时候可以获得多少赔付？','请顾问分别举例说明首年和以后的赔付，确认等待期、减额期、再次确诊条件和赔付是否与实际费用挂钩。']
}
};

export function guidePath(lang:Lang,topic:Topic) {
  return lang==='ru' && topic==='overview' ? '/services/category/insurance' : '/services/insurance/'+lang+'/'+topic;
}

// Korean terms stay visible so readers can find them in their documents.
export const vocabulary:Record<Topic,string[][]>={
 overview:[['보험료','Страховой взнос','납입하는 금액','Premium','保费'],['보험금','Страховая выплата','보험사가 지급하는 금액','Insurance benefit','保险金']],
 medical:[['본인부담금','Сумма за счёт пациента','환자가 부담하는 비용','Patient share','个人自付额'],['비급여','Услуги вне покрытия NHIS','건강보험이 적용되지 않는 항목','Services outside NHIS coverage','医保目录外项目']],
 foreigners:[['피부양자','Иждивенец застрахованного','직장가입자에게 생계를 의존하는 가족 등','Dependent','被扶养人'],['자격취득일','Дата получения статуса','가입 자격을 얻은 날','Eligibility start date','取得资格日期']],
 'russian-agents':[['보험약관','Условия договора','계약의 상세 조건','Policy terms','保险条款'],['갱신','Продление договора','계약을 새 기간으로 연장하는 것','Renewal','续保']],
 car:[['대물배상','Возмещение ущерба чужому имуществу','다른 사람의 재산 피해 배상','Property damage liability','第三方财产损失赔偿'],['자기차량손해','Ущерб своему автомобилю','내 차량에 발생한 손해','Damage to your vehicle','本车损失']],
 children:[['통원','Амбулаторное лечение','입원 없이 받는 진료','Outpatient care','门诊'],['입원','Госпитализация','병원에 머물며 받는 치료','Hospital admission','住院']],
 dental:[["충전치료", "Пломбирование", "치아를 메우는 치료", "Filling", "补牙"], ["보철치료", "Протезирование", "빠진 치아 등을 보완하는 치료", "Prosthetic treatment", "牙齿修复"]],
 cancer:[['진단비','Выплата при подтверждении диагноза','진단 확정에 따른 보험금','Diagnosis benefit','确诊给付'],['면책기간','Период без выплат по указанному риску','해당 보장을 받지 못하는 기간','Exclusion period','免责期']]
};
