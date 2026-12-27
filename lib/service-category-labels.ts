import { serviceCategory } from './service-directory';
// Canonical category labels are UI text and never require a translation request.
const languages = ['ru', 'en', 'ko', 'uz', 'zh', 'vi', 'tr', 'kk', 'km'];
const rows = [
'Бытовая техника и оборудование|Home appliances and equipment|가전제품 및 장비|Maishiy texnika va jihozlar|家用电器及设备|Đồ điện gia dụng và thiết bị|Ev aletleri ve ekipmanları|Тұрмыстық техника мен жабдықтар|គ្រឿងអគ្គិសនី និងឧបករណ៍ប្រើប្រាស់ក្នុងផ្ទះ',
'Бильярд|Billiards|당구|Bilyard|台球|Bi-a|Bilardo|Бильярд|ប៊ីយ៉ា',
'Медицина и клиники|Medicine and clinics|의료 및 클리닉|Tibbiyot va klinikalar|医疗与诊所|Y tế và phòng khám|Tıp ve klinikler|Медицина және клиникалар|សុខាភិបាល និងគ្លីនិក',
'Стоматология|Dentistry|치과|Stomatologiya|牙科|Nha khoa|Diş hekimliği|Стоматология|ទន្តពេទ្យ',
'Красота и уход|Beauty and care|미용 및 관리|Go‘zallik va parvarish|美容与护理|Làm đẹp và chăm sóc|Güzellik ve bakım|Сұлулық және күтім|សម្រស់ និងការថែទាំ',
'Массаж и спа|Massage and spa|마사지 및 스파|Massaj va spa|按摩与水疗|Mát-xa và spa|Masaj ve spa|Массаж және спа|ម៉ាស្សា និងស្ប៉ា',
'Переводчики|Interpreters|통역사|Tarjimonlar|翻译人员|Phiên dịch viên|Tercümanlar|Аудармашылар|អ្នកបកប្រែ',
'Переводчик|Interpreter|통역사|Tarjimon|翻译员|Phiên dịch viên|Tercüman|Аудармашы|អ្នកបកប្រែ',
'Юридические услуги|Legal services|법률 서비스|Yuridik xizmatlar|法律服务|Dịch vụ pháp lý|Hukuk hizmetleri|Заң қызметтері|សេវាច្បាប់',
'Визы и иммиграция|Visas and immigration|비자 및 이민|Viza va immigratsiya|签证与移民|Thị thực và nhập cư|Vize ve göçmenlik|Визалар және иммиграция|ទិដ្ឋាការ និងអន្តោប្រវេសន៍',
'Бухгалтерия и налоги|Accounting and taxes|회계 및 세무|Buxgalteriya va soliqlar|会计与税务|Kế toán và thuế|Muhasebe ve vergiler|Бухгалтерия және салық|គណនេយ្យ និងពន្ធ',
'Банки и денежные переводы|Banks and money transfers|은행 및 송금|Banklar va pul o‘tkazmalari|银行与汇款|Ngân hàng và chuyển tiền|Bankalar ve para transferleri|Банктер және ақша аударымдары|ធនាគារ និងផ្ទេរប្រាក់',
'Страхование|Insurance|보험|Sug‘urta|保险|Bảo hiểm|Sigorta|Сақтандыру|ធានារ៉ាប់រង',
'Недвижимость|Real estate|부동산|Ko‘chmas mulk|房地产|Bất động sản|Gayrimenkul|Жылжымайтын мүлік|អចលនទ្រព្យ',
'Работа и трудоустройство|Jobs and employment|일자리 및 취업|Ish va bandlik|工作与就业|Việc làm và tuyển dụng|İş ve istihdam|Жұмысқа орналасу|ការងារ',
'Образование|Education|교육|Ta’lim|教育|Giáo dục|Eğitim|Білім беру|ការអប់រំ',
'Детские услуги|Services for children|아동 서비스|Bolalar uchun xizmatlar|儿童服务|Dịch vụ cho trẻ em|Çocuk hizmetleri|Балаларға арналған қызметтер|សេវាសម្រាប់កុមារ',
'Автосервисы и ремонт|Auto service and repair|자동차 정비 및 수리|Avtoservis va ta’mirlash|汽车保养与维修|Bảo dưỡng và sửa chữa ô tô|Oto servis ve tamir|Автосервис және жөндеу|ជួសជុលរថយន្ត',
'Авто и мототехника|Cars and motorcycles|자동차 및 오토바이|Avtomobillar va mototexnika|汽车与摩托车|Ô tô và xe máy|Otomobil ve motosiklet|Авто және мототехника|រថយន្ត និងម៉ូតូ',
'Такси и трансфер|Taxi and transfers|택시 및 픽업|Taksi va transfer|出租车与接送|Taxi và đưa đón|Taksi ve transfer|Такси және трансфер|តាក់ស៊ី និងដឹកជញ្ជូន',
'Доставка и грузоперевозки|Delivery and freight|배송 및 화물 운송|Yetkazib berish va yuk tashish|配送与货运|Giao hàng và vận tải|Teslimat ve yük taşımacılığı|Жеткізу және жүк тасымалы|ដឹកជញ្ជូនទំនិញ',
'Переезды|Moving services|이사|Ko‘chish xizmatlari|搬家服务|Dịch vụ chuyển nhà|Taşınma hizmetleri|Көшу|រើផ្ទះ',
'Ремонт и строительство|Renovation and construction|수리 및 건설|Ta’mirlash va qurilish|装修与建筑|Sửa chữa và xây dựng|Tadilat ve inşaat|Жөндеу және құрылыс|ជួសជុល និងសំណង់',
'Уборка|Cleaning|청소|Tozalash|清洁|Vệ sinh|Temizlik|Тазалау|សម្អាត',
'Ремонт техники|Appliance repair|가전제품 수리|Texnika ta’miri|家电维修|Sửa chữa thiết bị|Cihaz tamiri|Техника жөндеу|ជួសជុលឧបករណ៍',
'Ювелирные мастерские|Jewelry workshops|귀금속 공방|Zargarlik ustaxonalari|珠宝工作室|Xưởng kim hoàn|Kuyumcu atölyeleri|Зергерлік шеберханалар|ជាងគ្រឿងអលង្ការ',
'Связь и интернет|Telecom and internet|통신 및 인터넷|Aloqa va internet|通信与互联网|Viễn thông và internet|İletişim ve internet|Байланыс және интернет|ទូរគមនាគមន៍ និងអ៊ីនធឺណិត',
'Рестораны и кафе|Restaurants and cafés|음식점 및 카페|Restoran va kafelar|餐厅与咖啡馆|Nhà hàng và quán cà phê|Restoranlar ve kafeler|Мейрамханалар мен кафелер|ភោជនីយដ្ឋាន និងហាងកាហ្វេ',
'Магазины и продукты|Shops and groceries|상점 및 식료품|Do‘konlar va oziq-ovqat|商店与食品|Cửa hàng và thực phẩm|Mağazalar ve gıda|Дүкендер және азық-түлік|ហាង និងគ្រឿងទេស',
'Цветы|Flowers|꽃|Gullar|鲜花|Hoa|Çiçekler|Гүлдер|ផ្កា',
'Туризм и экскурсии|Tourism and tours|관광 및 투어|Turizm va ekskursiyalar|旅游与观光|Du lịch và tham quan|Turizm ve turlar|Туризм және экскурсиялар|ទេសចរណ៍',
'Отели и проживание|Hotels and accommodation|호텔 및 숙박|Mehmonxonalar va turar joy|酒店与住宿|Khách sạn và lưu trú|Oteller ve konaklama|Қонақүйлер және тұру|សណ្ឋាគារ និងកន្លែងស្នាក់នៅ',
'Спорт и фитнес|Sports and fitness|스포츠 및 피트니스|Sport va fitnes|运动与健身|Thể thao và thể hình|Spor ve fitness|Спорт және фитнес|កីឡា និងហាត់ប្រាណ',
'Фото и видео|Photography and video|사진 및 영상|Foto va video|摄影与视频|Ảnh và video|Fotoğraf ve video|Фото және бейне|រូបថត និងវីដេអូ',
'Банкетный зал|Banquet hall|연회장|Banket zali|宴会厅|Sảnh tiệc|Ziyafet salonu|Банкет залы|សាលពិធី',
'Ведущий мероприятий|Event host|행사 진행자|Tadbir boshlovchisi|活动主持人|Người dẫn chương trình|Etkinlik sunucusu|Іс-шара жүргізушісі|ពិធីករ',
'Услуги для животных|Pet services|반려동물 서비스|Hayvonlar uchun xizmatlar|宠物服务|Dịch vụ thú cưng|Evcil hayvan hizmetleri|Жануарларға арналған қызметтер|សេវាសត្វចិញ្ចឹម',
'Реклама, дизайн и полиграфия|Advertising, design and printing|광고, 디자인 및 인쇄|Reklama, dizayn va poligrafiya|广告、设计与印刷|Quảng cáo, thiết kế và in ấn|Reklam, tasarım ve baskı|Жарнама, дизайн және баспа|ផ្សព្វផ្សាយ រចនា និងបោះពុម្ព',
'Другие услуги|Other services|기타 서비스|Boshqa xizmatlar|其他服务|Dịch vụ khác|Diğer hizmetler|Басқа қызметтер|សេវាផ្សេងៗ',
];
const labels = new Map(rows.map(row => { const values = row.split('|'); return [values[0].normalize('NFKC').trim().toLowerCase(), values]; }));
export function categoryTranslation(category: string, language: string): string | undefined {
  if (category === 'Покупка и аренда автомобилей') category = 'Авто и мототехника';
  return labels.get(category.normalize('NFKC').trim().toLowerCase())?.[languages.indexOf(language)];
}

export function displayServiceCategory(listing: {category: string}, language: string, translatedCategory?: string): string {
  const category = serviceCategory(listing);
  return categoryTranslation(category, language) ?? (category !== listing.category ? category : translatedCategory ?? category);
}
