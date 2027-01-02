const locales=['ru','ko','en','zh','vi']
const lang=locales.includes(localStorage.getItem('esx-map-lang'))?localStorage.getItem('esx-map-lang'):'ru'
const dictionary=new Map()
const translations=`
ESX · Карта Южной Кореи|ESX · 대한민국 지도|ESX · South Korea Map|ESX · 韩国地图|ESX · Bản đồ Hàn Quốc
Карта Кореи|한국 지도|Korea Map|韩国地图|Bản đồ Hàn Quốc
Свернуть панель|패널 접기|Collapse panel|收起面板|Thu gọn
Меню|메뉴|Menu|菜单|Menu
Категории|카테고리|Categories|分类|Danh mục
Обновить|새로고침|Refresh|刷新|Làm mới
Компания, город или адрес|업체, 도시 또는 주소|Business, city or address|商家、城市或地址|Doanh nghiệp, thành phố, địa chỉ
Поиск|검색|Search|搜索|Tìm kiếm
Найти|찾기|Find|查找|Tìm
Daiso на карте|다이소 표시|Show Daiso|显示大创|Hiện Daiso
Магазины ›|매장 ›|Stores ›|门店 ›|Cửa hàng ›
Компании|업체|Companies|商家|Công ty
Города|도시|Cities|城市|Thành phố
Места|명소|Places|地点|Địa điểm
Избранное|즐겨찾기|Favorites|收藏|Yêu thích
Вся Корея|전국|All Korea|韩国全境|Toàn Hàn Quốc
Автоматический объём при приближении|확대 시 자동 3D|Auto 3D on zoom|放大时自动显示3D|Tự động bật 3D khi phóng to
Моё местоположение|내 위치|My location|我的位置|Vị trí của tôi
Вернуть север наверх|북쪽 정렬|Reset north|朝北|Đặt hướng Bắc
Приблизить|확대|Zoom in|放大|Phóng to
Отдалить|축소|Zoom out|缩小|Thu nhỏ
Загрузка карты…|지도 로딩 중…|Loading map…|地图加载中…|Đang tải bản đồ…
Доступно обновление ESX|ESX 업데이트 가능|ESX update available|ESX 有新版本|Có bản cập nhật ESX
Обновите карту, чтобы увидеть изменения|변경 사항을 보려면 지도를 새로고침하세요|Refresh the map to see changes|刷新地图以查看更改|Làm mới bản đồ để xem thay đổi
Напомнить через 5 минут|5분 후 알림|Remind me in 5 minutes|5分钟后提醒|Nhắc sau 5 phút
Новое|신규|New|新|Mới
Скопировать адрес|주소 복사|Copy address|复制地址|Sao chép địa chỉ
Адрес скопирован|주소 복사 완료|Address copied|地址已复制|Đã sao chép địa chỉ
Выделите адрес вручную|주소를 직접 선택하세요|Select the address manually|请手动选择地址|Chọn địa chỉ thủ công
Карточка в ESX ↗|ESX 상세 정보 ↗|ESX profile ↗|ESX 详情 ↗|Hồ sơ ESX ↗
Адрес в Naver Map ↗|네이버 지도 ↗|View on Naver Map ↗|在 Naver 地图查看 ↗|Xem trên Naver Map ↗
Определяем местоположение…|위치 확인 중…|Locating…|正在定位…|Đang định vị…
Windows не определила местоположение.|Windows에서 위치를 찾을 수 없습니다.|Windows couldn’t locate you.|Windows 无法定位。|Windows không thể xác định vị trí.
Разрешения|권한|Permissions|权限|Quyền truy cập
Вы здесь · точность около|내 위치 · 오차 약|You are here · accuracy about|您在这里 · 精度约|Bạn ở đây · sai số khoảng
м|m|m|米|m
Адрес здания|건물 주소|Building address|建筑地址|Địa chỉ tòa nhà
Адрес здания не указан|건물 주소 없음|Address unavailable|暂无地址|Chưa có địa chỉ
Индекс|우편번호|Postal code|邮编|Mã bưu chính
Этажей —|층수 —|Floors —|楼层数 —|Số tầng —
Ищем адрес…|주소 검색 중…|Finding address…|正在查询地址…|Đang tìm địa chỉ…
Не удалось загрузить адрес|주소를 불러올 수 없습니다|Could not load address|无法加载地址|Không thể tải địa chỉ
Позвонить|전화하기|Call|拨打电话|Gọi điện
Поделиться|공유|Share|分享|Chia sẻ
Ссылка скопирована|링크 복사 완료|Link copied|链接已复制|Đã sao chép liên kết
Сбросить фильтр|필터 초기화|Clear filter|清除筛选|Xóa bộ lọc
Все категории|전체|All categories|全部分类|Tất cả danh mục
Нажмите на здание или точку карты и выберите «В избранное».|건물이나 지도 위의 지점을 눌러 즐겨찾기에 추가하세요.|Select a building or point and choose Add to favorites.|点击建筑或地点，然后选择加入收藏。|Chọn tòa nhà hoặc địa điểm rồi thêm vào mục yêu thích.
без метки|위치 미등록|no pin|未标记|chưa ghim
☆  В избранное|☆ 즐겨찾기 추가|☆ Add to favorites|☆ 加入收藏|☆ Thêm vào yêu thích
★  Убрать из избранного|★ 즐겨찾기 삭제|★ Remove from favorites|★ 取消收藏|★ Bỏ yêu thích
Нажмите Enter для поиска адреса|Enter 키로 주소 검색|Press Enter to search addresses|按回车键搜索地址|Nhấn Enter để tìm địa chỉ
Ищем в Южной Корее…|국내 검색 중…|Searching South Korea…|正在韩国搜索…|Đang tìm tại Hàn Quốc…
Ничего не найдено. Попробуйте корейское название или адрес с номером дома.|검색 결과가 없습니다. 한글 명칭이나 건물 번호를 입력하세요.|No results. Try a Korean name or street address with a house number.|未找到结果。请尝试韩文名称或含门牌号的地址。|Không tìm thấy. Hãy thử tên tiếng Hàn hoặc địa chỉ có số nhà.
Поиск недоступен. Проверьте интернет и повторите запрос через несколько секунд.|인터넷 연결을 확인한 후 다시 검색하세요.|Check your connection and try again shortly.|请检查网络，稍后重试。|Kiểm tra mạng và thử lại sau.
Не удалось загрузить карту. Проверьте интернет и нажмите F5.|연결 확인 후 F5를 누르세요.|Check your connection and press F5.|检查网络后按 F5。|Kiểm tra mạng rồi nhấn F5.
Колесо — масштаб   ·   Правая кнопка мыши — наклон и поворот|휠로 확대 및 축소 · 오른쪽 버튼으로 기울이기 및 회전|Scroll to zoom · Right-drag to tilt and rotate|滚轮缩放 · 右键拖动倾斜和旋转|Cuộn để thu phóng · Kéo chuột phải để nghiêng và xoay
Точка|지점|Point|位置|Điểm
Не удалось запустить карту. Проверьте поддержку WebGL и нажмите F5.|WebGL 지원 확인 후 F5를 누르세요.|Check WebGL support and press F5.|检查 WebGL 支持后按 F5。|Kiểm tra WebGL rồi nhấn F5.
Адрес уточняйте у компании|업체에 주소 문의|Ask the business for its address|请联系商家确认地址|Hỏi doanh nghiệp về địa chỉ
Визы и иммиграция|비자 및 이민|Visas and immigration|签证与移民|Thị thực và nhập cư
Ведущий мероприятий|행사 진행자|Event hosts|活动主持|MC sự kiện
Связь и интернет|통신 및 인터넷|Telecom and internet|通信与网络|Viễn thông và Internet
Банкетный зал|연회장|Banquet halls|宴会厅|Sảnh tiệc
Рестораны и кафе|음식점 및 카페|Restaurants and cafés|餐厅和咖啡馆|Nhà hàng và quán cà phê
Медицина и клиники|의료 및 병원|Healthcare and clinics|医疗与诊所|Y tế và phòng khám
Магазины и продукты|상점 및 식료품|Shops and groceries|商店与食品|Cửa hàng và thực phẩm
Покупка и аренда автомобилей|자동차 구매 및 대여|Car sales and rentals|购车与租车|Mua và thuê ô tô
Бильярд|당구|Billiards|台球|Bi-a
Красота и уход|뷰티 및 관리|Beauty and care|美容护理|Làm đẹp
Авто и мототехника|자동차 및 오토바이|Cars and motorcycles|汽车和摩托车|Ô tô và xe máy
Доставка и грузоперевозки|배송 및 화물 운송|Delivery and freight|配送与货运|Giao hàng và vận tải
Стоматология|치과|Dentistry|牙科|Nha khoa
Ювелирные мастерские|귀금속 공방|Jewelers|珠宝工坊|Xưởng kim hoàn
Недвижимость|부동산|Real estate|房地产|Bất động sản
Цветы|꽃집|Florists|鲜花|Cửa hàng hoa
Автошкола / Обучение вождению|운전학원|Driving schools|驾校|Trường dạy lái xe
Образование|교육|Education|教育|Giáo dục
Спорт и фитнес|스포츠 및 피트니스|Sports and fitness|运动与健身|Thể thao và thể hình
Юридические услуги|법률 서비스|Legal services|法律服务|Dịch vụ pháp lý
Автосервисы и ремонт|자동차 정비|Auto repair|汽车维修|Sửa chữa ô tô
Массаж и спа|마사지 및 스파|Massage and spa|按摩与水疗|Mát-xa và spa
Ремонт и строительство|인테리어 및 건설|Renovation and construction|装修与建筑|Sửa chữa và xây dựng
Реклама, дизайн и полиграфия|광고, 디자인 및 인쇄|Advertising, design and print|广告、设计与印刷|Quảng cáo, thiết kế và in ấn
Сеул|서울|Seoul|首尔
Хвасон|화성|Hwaseong|华城
Ансан|안산|Ansan|安山
Инчхон|인천|Incheon|仁川
Сувон|수원|Suwon|水原
Пусан|부산|Busan|釜山
Тэгу|대구|Daegu|大邱
Тэджон|대전|Daejeon|大田
Кванджу|광주|Gwangju|光州
Чхонан|천안|Cheonan|天安
Ульсан|울산|Ulsan|蔚山
Чеджу|제주|Jeju|济州
Паран|발안|Baran|发安
Каннам|강남|Gangnam|江南
Лотте Уорлд Тауэр|롯데월드타워|Lotte World Tower|乐天世界塔|Tháp Lotte World
Кёнбоккун|경복궁|Gyeongbokgung Palace|景福宫|Cung Gyeongbokgung
Сонгдо|송도|Songdo|松岛
Хэундэ|해운대|Haeundae|海云台
Центр|도심|Downtown|市中心|Trung tâm
Хяннам|향남|Hyangnam|乡南
Вся Южная Корея|전국|Nationwide|韩国全国|Toàn Hàn Quốc
Чонджу|전주|Jeonju|全州
Асан|아산|Asan|牙山
Осан|오산|Osan|乌山
Чангвон|창원|Changwon|昌原
Дунпхо|둔포|Dunpo|屯浦
Сосан|서산|Seosan|瑞山
Чоам|조암|Joam|朝岩
Синдон|신동|Sin-dong|新洞
Ансон|안성|Anseong|安城
Пхёнтхэк|평택|Pyeongtaek|平泽
Кёнсан|경산|Gyeongsan|庆山
Чхонджу|청주|Cheongju|清州
Кимхэ|김해|Gimhae|金海
Кёнджу|경주|Gyeongju|庆州
Посын|포승|Poseung|浦升
Нери|내리|Nae-ri|内里
Дунпхо-мён|둔포면|Dunpo-myeon|屯浦面
Сосан-дон|서상동|Seosang-dong|西上洞
Танджин|당진|Dangjin|唐津
Хапток|합덕|Hapdeok|合德
Намян-ып|남양읍|Namyang-eup|南阳邑
Синчанг|신창|Sinchang|新昌
Сонгон-дон|성건동|Seonggeon-dong|城乾洞
Коян|고양|Goyang|高阳
Бундан|분당|Bundang|盆唐
Янпхён|양평|Yangpyeong|杨平
Язык|언어|Language|语言|Ngôn ngữ
`
for(const row of translations.trim().split(/\r?\n/)){
 const a=row.split('|')
 dictionary.set(a[0],a[locales.indexOf(lang)]||a[2])
}
function tr(s){
 if(!s||lang==='ru')return s
 const k=s.trim(),v=dictionary.get(k)
 if(v)return s.replace(k,v)
 if(k.startsWith('🇰🇷'))return '🇰🇷 '+tr('Вся Корея')
 return s
}
function subText(s){
 if(!s||lang==='ru')return s
 return s.split(' · ').map(t=>dictionary.get(t)||t.split(/[,;] /).map(x=>tr(x.replace(/^хвасонг$/i,'Хвасон').replace(/^Ансонг$/,'Ансон').replace('Дунпо','Дунпхо').replace('чоам','Чоам').replace('Ансан (안산)','Ансан'))).join(', ')).join(' · ')
}
document.documentElement.lang=lang
for(const node of document.querySelectorAll('title,aside > header > b,button,label,.language span,#tip,#updateNotice b,#updateNotice small,input')){
 for(const a of ['title','placeholder','aria-label'])if(node.hasAttribute(a))node.setAttribute(a,tr(node.getAttribute(a)))
 for(const t of node.childNodes)if(t.nodeType===3)t.textContent=tr(t.textContent)
}
const picker=document.getElementById('language')
picker.value=lang
picker.setAttribute('aria-label',tr('Язык'))
picker.onchange=()=>{
 localStorage.setItem('esx-map-lang',picker.value)
 document.getElementById('refresh').click()
}

;(()=>{
 const flags={
 ru:'<path fill="#fff" d="M0 0h30v10H0z"/><path fill="#0646ac" d="M0 7h30v7H0z"/><path fill="#df2838" d="M0 14h30v6H0z"/>',
 ko:'<rect width="30" height="20" fill="white"/><circle cx="15" cy="10" r="5" fill="#ca2441"/><path fill="#06439b" d="M10 10a2.5 2.5 0 0 0 5 0a2.5 2.5 0 0 1 5 0a5 5 0 0 1-10 0"/><path stroke="#111" d="M3 6l3-4m-2 5 3-4m-2 5 3-4m14 0 3 4m-2-5 3 4m-2-5 3 4M3 14l3 4m-2-5 3 4m-2-5 3 4m14 0 3-4m-2 5 3-4m-2 5 3-4"/>',
 en:'<rect width="30" height="20" fill="white"/><path stroke="#bb193b" stroke-width="1.54" d="M0 .77h30M0 3.85h30M0 6.92h30M0 10h30M0 13.08h30M0 16.15h30M0 19.23h30"/><rect width="14" height="11" fill="#23396c"/>'+Array.from({length:20},(_,i)=>'<circle fill="white" r=".54" cx="'+(2+i%5*2.5)+'" cy="'+(1.6+Math.floor(i/5)*2.6)+'"/>').join(''),
 vi:'<rect width="30" height="20" fill="#da251d"/><path fill="#ffed00" d="M15 3l1.6 5h5.3l-4.3 3.1 1.7 5-4.3-3.1-4.3 3.1 1.7-5L8.1 8h5.3z"/>'
 }
 flags.zh='<rect width="30" height="20" fill="#de2910"/>'+[[5,5,.52],[10,2,.17],[12,4,.17],[12,7,.17],[10,9,.17]].map(([x,y,k])=>'<path fill="gold" transform="translate('+x+' '+y+') scale('+k+')" d="M0-7l1.6 5h5.3L2.6 1l1.7 5L0 3l-4.3 3 1.7-5-4.3-3h5.3z"/>').join('')
 const row=picker.parentElement
 const box=document.createElement('div')
 box.className='langBox'
 row.replaceWith(box)
 box.append(picker)
 picker.hidden=true
 const choices=document.createElement('div')
 choices.className='langChoices'
 choices.id='langChoices'
 function button(code){
  const b=document.createElement('button')
  b.title=picker.querySelector('option[value="'+code+'"]').textContent
  b.innerHTML='<svg aria-hidden="true" viewBox="0 0 30 20">'+flags[code]+'</svg>'+code.toUpperCase()
  return b
 }
 const current=button(lang)
 current.id='langCurrent'
 current.setAttribute('aria-controls',choices.id)
 current.setAttribute('aria-label',tr('Язык')+' '+current.title)
 function expand(on){choices.hidden=!on;current.setAttribute('aria-expanded',String(on))}
 expand(false)
 current.onclick=()=>expand(choices.hidden)
 for(const code of locales){
  const b=button(code)
  b.setAttribute('aria-pressed',String(code===lang))
  b.onclick=()=>{expand(false);current.focus();if(code!==lang){picker.value=code;picker.dispatchEvent(new Event('change'))}}
  choices.append(b)
 }
 box.append(current,choices)
 document.addEventListener('click',e=>{if(!box.contains(e.target))expand(false)})
 box.addEventListener('focusout',e=>{if(!box.contains(e.relatedTarget))expand(false)})
 box.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!choices.hidden){e.stopPropagation();expand(false);current.focus()}
 })
})()
