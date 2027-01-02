// Local desktop map. One classification per POI, preserving native rank filters.
const mapFilters=(()=>{
 const groups=[
 ['food','Еда и рестораны|음식점|Restaurants|餐厅|Nhà hàng','restaurant fast_food food_court food pizza sushi burger bbq ice_cream'],
 ['coffee','Кофейни|카페|Cafés|咖啡馆|Quán cà phê','cafe coffee coffee_shop tea bubble_tea'],
 ['bars','Бары и клубы|술집|Bars & clubs|酒吧|Quán bar','pub beer bar nightclub biergarten'],
 ['clothes','Одежда и обувь|의류 및 신발|Clothing & shoes|服装鞋类|Quần áo và giày','clothing clothes fashion shoes tailor boutique bag'],
 ['mall','Торговые центры|쇼핑몰|Shopping malls|购物中心|Trung tâm thương mại','mall department_store shopping_centre shopping_center shopping_mall'],
 ['grocery','Продукты|식료품|Groceries|食品|Thực phẩm','grocery supermarket convenience bakery butcher greengrocer seafood market marketplace alcohol_shop wine beverages deli confectionery'],
 ['shops','Другие магазины|기타 상점|Other shops|其他商店|Cửa hàng khác','shop furniture florist electronics books gifts gift jewelry mobile_phone toys hardware'],
 ['parking','Парковки|주차장|Parking|停车场|Bãi đỗ xe','parking parking_space parking_entrance car_park'],
 ['metro',metroWords[0],'subway subway_entrance metro subway_station'],
 ['bus','Автобусные остановки|버스 정류장|Bus stops|公交站|Trạm xe buýt','bus bus_stop bus_station bus_platform'],
 ['transport','Другой транспорт|기타 교통|Other transport|其他交通|Giao thông khác','rail railway train train_station station tram_stop ferry_terminal ferry taxi airport aerodrome aerialway platform public_transport'],
 ['bike','Велосипеды|자전거|Bicycles|自行车|Xe đạp','bicycle bicycle_parking bicycle_rental bicycle_repair_station'],
 ['auto','АЗС и автосервисы|주유소 및 정비|Fuel & car services|加油及维修|Xăng và ô tô','fuel charging_station car car_rental car_repair car_wash car_parts'],
 ['medical','Клиники и больницы|병원|Healthcare|医疗|Y tế','hospital doctor doctors clinic dentist healthcare health_centre veterinary'],
 ['pharmacy','Аптеки|약국|Pharmacies|药店|Nhà thuốc','pharmacy chemist'],
 ['hotel','Отели|숙박|Hotels|酒店|Khách sạn','hotel motel hostel guest_house apartment lodging camp_site campsite'],
 ['bank','Банки и банкоматы|은행 및 ATM|Banks & ATMs|银行及取款机|Ngân hàng và ATM','bank atm bureau_de_change'],
 ['beauty','Красота и уход|미용|Beauty|美容|Làm đẹp','hairdresser beauty massage spa cosmetics'],
 ['education','Школы и детсады|학교 및 유치원|Education|教育|Giáo dục','school kindergarten college university nursery childcare'],
 ['civic','Госучреждения|공공기관|Public services|公共机构|Cơ quan công','town_hall townhall courthouse police post_office post fire_station embassy government community_centre'],
 ['culture','Музеи и культура|문화|Culture|文化|Văn hóa','library cinema art_gallery gallery museum theatre art arts_centre artwork'],
 ['sights','Достопримечательности|관광지|Sights|景点|Điểm tham quan','attraction viewpoint monument memorial castle historic information tourism'],
 ['parks','Парки и отдых|공원|Parks|公园|Công viên','park garden playground zoo theme_park picnic_site'],
 ['sport','Спорт|스포츠|Sports|体育|Thể thao','sport sports_centre stadium swimming_pool tennis fitness_centre yoga pitch gym'],
 ['religion','Храмы|종교 시설|Places of worship|宗教场所|Nơi thờ tự','place_of_worship church mosque temple synagogue buddhist christian'],
 ['toilets','Туалеты|화장실|Toilets|卫生间|Nhà vệ sinh','toilets toilet'],
 ['other','Прочие объекты|기타 장소|Other places|其他地点|Địa điểm khác','']
 ]
 const selected=new Set(),layers=new Map()
 const fields=groups.filter(g=>g[2]).flatMap(([id,,words])=>[words.split(' '),id])
 const classify=(field,fallback)=>['match',['coalesce',['get',field],''],...fields,fallback]
 const kind=classify('subclass',classify('class',classify('kind',classify('amenity',classify('shop',classify('tourism',classify('leisure','other')))))))
 const civic=['education','civic','civic','civic','culture','civic','civic','education','medical']
 function prepare(l){
  if(l['source-layer']!=='poi'&&!['pois','public_transport','esx-civic'].includes(l.id))return
  if(l.id==='poi_r20'||l.id==='poi_r7')l.minzoom=15
  const key=l.id==='esx-civic'?['get','group']:l.id==='public_transport'?classify('kind','transport'):kind
  layers.set(l.id,{key,base:l.filter})
  Object.assign(l.layout??={}, {visibility:selected.size?'visible':'none'})
  l.filter=filter(layers.get(l.id))
 }
 function filter({base,key}){
  const test=['in',key,['literal',[...selected]]]
  return base?['all',base,test]:test
 }
 function sync(){
  if(metroVisible!==selected.has('metro'))metroButton.click()
  if(typeof map!=='undefined'&&map)for(const [id,layer] of layers){
   if(!map.getLayer(id))continue
   if(selected.size)map.setFilter(id,filter(layer))
   map.setLayoutProperty(id,'visibility',selected.size?'visible':'none')
  }
  refresh()
 }
 function refresh(){
  document.querySelectorAll('[data-poi]').forEach(b=>b.setAttribute('aria-pressed',String(selected.has(b.dataset.poi))))
 }
 metroButton.addEventListener('click',()=>{
  if(selected.has('metro')===metroVisible)return
  if(metroVisible)selected.add('metro');else selected.delete('metro')
  sync()
 })
 let expanded=false
 function draw(rows){
  const grid=el('div','','poiGrid')
  for(const [id,title] of groups){
   const label=title.split('|')[locales.indexOf(lang)]||title
   const b=el('button',label,'poiChoice')
   b.dataset.poi=id
   b.setAttribute('aria-pressed',String(selected.has(id)))
   b.onclick=()=>{
    if(selected.has(id))selected.delete(id);else selected.add(id)
    sync()
   }
   grid.append(b)
  }
  const more=el('button','','poiChoice poiMore')
  const labels=[['Ещё…','Свернуть'],['더 보기…','접기'],['More…','Show less'],['更多…','收起'],['Thêm…','Thu gọn']][locales.indexOf(lang)]
  function display(){
   grid.classList.toggle('compact',!expanded)
   more.setAttribute('aria-expanded',String(expanded))
   more.textContent=labels[Number(expanded)]
  }
  more.onclick=()=>{
   expanded=!expanded
   display()
   if(!expanded)rows.scrollTop=0
  }
  grid.insertBefore(more,grid.children[5])
  display()
  rows.append(grid,directoryPromo(),el('button',tr('Компании')+' ESX','poiHeading'))
 }
 return {draw,prepare,civic,refresh}
})()
