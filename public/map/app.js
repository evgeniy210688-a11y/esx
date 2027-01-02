const $=id=>document.getElementById(id)
const cities=[
 ['Сеул','서울 · Центр',126.9784,37.567,16.2],['Хвасон','화성 · Хяннам',126.917,37.13,14],['Ансан','안산',126.83,37.3219],['Инчхон','인천',126.7052,37.4563],['Сувон','수원',127.0286,37.2636],['Пусан','부산',129.0756,35.1796],['Тэгу','대구',128.6014,35.8714],['Тэджон','대전',127.3845,36.3504],['Кванджу','광주',126.8526,35.1595],['Чхонан','천안',127.1139,36.8151],['Ульсан','울산',129.3114,35.5384],['Чеджу','제주',126.5312,33.4996]
]
const places=[['Паран','Хвасон · 발안초등학교',126.9095,37.1299],['Каннам','강남역 · Сеул',127.0276,37.4979],['Лотте Уорлд Тауэр','롯데월드타워 · Сеул',127.1026,37.5126],['Кёнбоккун','경복궁 · Сеул',126.977,37.5796],['Сонгдо','송도 센트럴파크 · Инчхон',126.638,37.392],['Хэундэ','해운대해수욕장 · Пусан',129.1604,35.1587]]
function point([name,sub,x,y,z=14]){return {name,sub,xy:[x,y],zoom:z}}
const groups={org:window.companies,daiso:window.stores,cities:cities.map(point),places:places.map(p=>point([...p,p[0]==="Паран"?17.7:16.4])),saved:JSON.parse(localStorage.getItem('esx-map-saved')||'[]')}
for(const p of groups.saved){
 const fix=civicFixes.find(f=>f.index>=0&&p.institution&&p.xy?.join()===f.old.join())
 if(fix)Object.assign(p,institutionPoint(fix.index))
}
const input=document.querySelector('input'),panel=document.querySelector('section')
let map,marker,popup,tab='cities',auto=true,manual=false,request=0
const previous=JSON.parse(sessionStorage.getItem('camera')||'null')
sessionStorage.removeItem('camera')
if(previous){
 auto=previous.auto;manual=previous.manual
 $('showStores').checked=previous.stores
}
function menu(open){
 $('actionsList').hidden=!open
 $('menuBtn').setAttribute('aria-expanded',String(open))
}
$('menuBtn').onclick=()=>menu($('actionsList').hidden)
document.addEventListener('pointerdown',e=>{if(!$('actions').contains(e.target))menu(false)})
$('actions').onfocusout=e=>{if(e.relatedTarget&&!$('actions').contains(e.relatedTarget))menu(false)}
$('actions').onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();menu(false);$('menuBtn').focus()}}
$('refresh').onclick=()=>{
 if(map)sessionStorage.setItem('camera',JSON.stringify({view:{center:map.getCenter().toArray(),zoom:map.getZoom(),pitch:map.getPitch(),bearing:map.getBearing()},auto,manual,stores:$('showStores').checked}))
 atlas.refresh()
}

const pitch=z=>Math.min(55,Math.max(0,(z-13.4)*19))
function el(t,txt,cls=''){let n=document.createElement(t);n.textContent=txt;n.className=cls;return n}
function render(key,items=groups[key],empty=tr('Нажмите на здание или точку карты и выберите «В избранное».')){
 $('clearCategory').hidden=!groups.org.length||!['org','categories'].includes(key)
 $('clearCategory').textContent=key==='org'?'‹ '+tr('Категории'):tr('Компании')+' · '+groups.org.length+' ›'
 tab=key;panel.hidden=false;$('fold').textContent='−'
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.id===key))
 $('rows').replaceChildren()
 if(key==='places'&&items===groups.places)placeButtons()
 if(!items.length)$('rows').append(el('p',empty))
 for(const p of items){
  $('rows').append(companyRow(p,key))
 }
}
function select(p,cardPosition={}){collapseMap();
 marker?.remove();popup?.remove()
 marker=new maplibregl.Marker({color:'#4652eb'}).setLngLat(p.xy).addTo(map)
 const body=el('div',''),save=el('button','','primary'),idx=()=>groups.saved.findIndex(a=>a.xy.join()===p.xy.join())
 function sync(){save.textContent=idx()<0?tr('☆  В избранное'):tr('★  Убрать из избранного')}
 sync()
 save.onclick=()=>{if(idx()<0)groups.saved.unshift({...p,zoom:Math.max(16,p.zoom)});else groups.saved.splice(idx(),1);localStorage.setItem('esx-map-saved',JSON.stringify(groups.saved));sync();if(tab==='saved')render(tab)}
 body.append(el('b',tr(p.name)));addDistance(body,p);if((p.transit||p.institution)&&p.sub&&!p.address)body.append(el('small',p.sub));if(p.address)details(p,body);else body.append(el('small',p.xy.slice().reverse().map(x=>x.toFixed(5)).join(', ')));if(p.buildingInfo)buildingCompanies(p,body);sharePlace(p,body);body.append(save)
 popup=new maplibregl.Popup({offset:40,...cardPosition,maxWidth:'280px',closeOnClick:false,focusAfterOpen:false}).setLngLat(p.xy).setDOMContent(body).addTo(map)
 if(p.chain||p.guide||p.institution||groups.places.includes(p))highlightPlace(p, popup)
 popup.on('close',()=>{marker?.remove();queueMicrotask(()=>{if(activeHouse&&(!popup?.isOpen()||popup.getLngLat().distanceTo(maplibregl.LngLat.convert(activeHouse.xy))>0.1))clearHouse()})})
}
function go(p){if(p.transit&&!metroVisible)metroButton.click();
 if(!map||!p.xy)return;if(p.chain)showChain(p.chain,true);if(p.store&&!$('showStores').checked)$('showStores').click()
 manual=false;popup?.remove()
 const closeUp=!!(p.institution||p.buildingInfo||p.store||p.chain||p.categories||p.url||p.address)
 const wide=innerWidth>=1120
 const zoom=closeUp?Math.min(map.getMaxZoom(),Math.max(p.zoom||0,wide?18.9:18.5)):p.zoom
 const offset=closeUp?(wide?[40,35]:[135,Math.min(150,innerHeight*.22)]):[135,40]
 map.flyTo({center:p.xy,zoom,pitch:auto?(closeUp?34:pitch(zoom)):0,bearing:auto&&zoom>=15?-22:0,offset:compactMap.matches?[0,Math.min(innerHeight*.17,125)]:offset,duration:1500})
 select(p,closeUp&&!compactMap.matches?(wide?{anchor:'left',offset:[155,-45]}:{offset:105}):{})
}
for(const key of Object.keys(groups))if($(key))$(key).onclick=()=>{request++;input.value='';render(key)}
$('fold').onclick=()=>{panel.hidden=!panel.hidden;$('fold').textContent=panel.hidden?'+':'−'}
input.oninput=()=>{request++;if(!input.value)$('org').click();else{const a=findGuidePlaces(input.value).concat(findCompanies(input.value),findTransit(input.value),findInstitutions(input.value));if(a.length)render('results',a);else render('results',[],tr('Нажмите Enter для поиска адреса'))}}
document.querySelector('form').onsubmit=async e=>{
 e.preventDefault()
 const q=input.value.trim(),id=++request
 if(!q)return
 const known=recentBuildings.get(addressKey(q))
 if(known){render('results',[known]);input.blur();go(known);return}
 const road=parseRoad(q)
 if(road){
  render('results',[],tr('Ищем в Южной Корее…'))
  const buildings=await findBuildings(road).catch(()=>[])
  if(id!==request)return
  if(buildings.length){
   render('results',buildings)
   input.blur()
   if(buildings.length===1)go(buildings[0])
   return
  }
 }
 const local=[...groups.cities,...groups.places].filter(p=>tr(p.name).toLowerCase()===q.toLowerCase()||p.name.toLowerCase()===q.toLowerCase()||p.sub.split(' ·')[0]===q).concat(findGuidePlaces(q),findCompanies(q),findTransit(q),findInstitutions(q))
 if(local.length){render('results',local);if(local[0].xy)go(local[0]);return}
 render('results',[],tr('Ищем в Южной Корее…'))
 try{
  const result=await atlas.search(q)
  if(id!==request)return
  render('results',result,tr('Ничего не найдено. Попробуйте корейское название или адрес с номером дома.'))
  if(result.length)go(result[0])
 }catch{if(id===request)render('results',[],tr('Поиск недоступен. Проверьте интернет и повторите запрос через несколько секунд.'))}
}
function hint(t){$('tip').hidden=false;$('tip').textContent=t}
async function init(){
 const style=await atlas.style()
 for(const l of style.layers){
 const p=l.paint||{}
 if(l.type==='background')p['background-color']='#cad4d9'
 if(l.id==='park')p['fill-color']='#96bfa6'
 if(l.type==='line'&&/^(road|bridge|tunnel)/.test(l.id)&&!l.id.includes('casing')){
 if(['#fea','#fc8'].includes(p['line-color'])||l.id==='road_motorway')p['line-color']='#e4bf89'
 if(['#fff','hsl(0,0%,100%)'].includes(p['line-color']))p['line-color']='#e9edef'
 }
 if(l.type==='symbol'&&p['text-halo-color'])p['text-halo-color']='rgba(239,244,246,0.85)'
 }
 // Local connector south of SABINA, from route 82 to 발안천길.
 const roadIndex=style.layers.findIndex(l=>l.id===(localMode?'streets':'road_minor'))
 if(roadIndex>=0){
  const base=style.layers[roadIndex]
  style.sources['balan-access']={type:'geojson',data:{type:'Feature',properties:{kind:'residential'},geometry:{
   type:'LineString',coordinates:[[126.906169,37.130475],[126.90631,37.130435],[126.90656,37.130353],[126.906798,37.130255]]
  }}}
  style.layers.splice(roadIndex,0,{id:'balan-access',source:'balan-access',type:'line',minzoom:14,
   layout:{'line-join':'round','line-cap':'round'},paint:{'line-color':'#edf0f3','line-width':base.paint['line-width']}})
 }
 const building=style.layers.find(l=>l.id==='building-3d')
 const height=localMode?7:['to-number',['get','render_height'],5]
 building.paint['fill-extrusion-height']=['interpolate',['linear'],['zoom'],14,0,15.7,height]
 building.paint['fill-extrusion-color']=['interpolate',['linear'],height,0,'#f6f4ef',15,'#e6eaf7',50,'#c8d7fa',160,'#91b3ef']
 building.paint['fill-extrusion-opacity']=0.95
 style.layers.find(l=>l.id==='water').paint['fill-color']='#78aecb'
 style.layers.find(l=>l.id==='building').maxzoom=15
 for(const l of style.layers)if(Array.isArray(l.layout?.['text-field'])&&JSON.stringify(l.layout['text-field']).includes('name:nonlatin'))l.layout['text-field']=['coalesce',['get','name:'+lang],['get','name_'+lang],['get','name:ko'],['get','name'],['get','name:en']]
 // Draw opaque walls after ground labels, including offline street numbers.
 style.layers=style.layers.filter(layer=>layer!==building)
 style.layers.push(building)
 building.paint['fill-extrusion-opacity']=1
 style.layers.forEach(mapFilters.prepare)
 style.layers.forEach(desktopNight.prepare)
 map=new maplibregl.Map({container:'map',style,...(location.hash==='#daiso'?{center:groups.daiso[0].xy,zoom:18.8,pitch:32,bearing:0}:location.hash==='#paran'?{center:[126.9095,37.1299],zoom:17.75,pitch:40,bearing:0}:{center:[126.9778,37.5663],zoom:16.25,pitch:53,bearing:-23}),...previous?.view,maxPitch:70,minZoom:5,maxZoom:19,maxBounds:[[119,28],[136,43]],localIdeographFontFamily:'Malgun Gothic',attributionControl:false})
 desktopNight.attach()
 map.addControl(new maplibregl.AttributionControl({compact:true,customAttribution:'ESX · 소상공인시장진흥공단 상가정보 2025.06 · <a href="https://openfreemap.org/" target="_blank">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap</a>'}))
 const credits=map.getContainer().querySelector('.maplibregl-ctrl-attrib')
 credits.open=false
 credits.classList.remove('maplibregl-compact-show')
 map.addControl(new maplibregl.ScaleControl(),'bottom-left')
 map.on('error',e=>{console.warn(e.error?.message);if(!map.isSourceLoaded('openmaptiles'))hint(tr('Не удалось загрузить карту. Проверьте интернет и нажмите F5.'))})
 map.on('load',()=>{openDirectoryPlace();if(!auto){map.setLayoutProperty('building-3d','visibility','none');map.setLayerZoomRange('building',13,22);map.dragRotate.disable()}if(!localMode){localBuildings();enhance().catch(console.warn)}companiesLayer('esx',window.companies);companiesLayer('shops',groups.daiso);for(const [key,c] of Object.entries(chains))if(c.button.getAttribute('aria-pressed')==='true')showChain(key,true);addTransit();addInstitutions()
  for(const id of ['mois-volume','kr-volume','building-3d'])if(map.getLayer(id))map.moveLayer(id)
  hint(tr('Колесо — масштаб   ·   Правая кнопка мыши — наклон и поворот'));setTimeout(()=>$('tip').hidden=true,8500)})
 map.on('rotate',()=>$('north').firstElementChild.style.transform='rotate('+(-map.getBearing())+'deg)')
 map.on('pitchstart',e=>{if(e.originalEvent)manual=true})
 map.on('zoomend',()=>{if(auto&&!manual&&Math.abs(map.getPitch()-pitch(map.getZoom()))>1)map.easeTo({pitch:pitch(map.getZoom()),duration:380})})
 map.on('click',e=>{
  clearHouse();const hits=map.queryRenderedFeatures(e.point);const transit=hits.find(f=>f.source==="metro");if(transit){select(transitPoints[transit.properties.i]);return}if(hits.some(f=>/^(esx|shops)-/.test(f.layer.id)))return;
  const house=hits.find(f=>f.source==='mois')
  if(house&&$('showStores').checked){
   const addr=house.properties.street_name+' '+house.properties.house_number
   const shop=groups.daiso.find(p=>p.address.endsWith(' '+addr)&&Math.hypot(p.xy[0]-e.lngLat.lng,p.xy[1]-e.lngLat.lat)<0.0007)
   if(shop){go(shop);return}
  }
  if(house){pickHouse(house,e.lngLat.toArray());showAddress(house.properties,e.lngLat.toArray());return}
  const picked=hits.find(f=>['building','building-3d','kr-volume','kr-base'].includes(f.layer.id));if(picked){pickHouse(picked,e.lngLat.toArray());if(!localMode){lookupAddress(e.lngLat.toArray());return}const b=hits.find(f=>f.sourceLayer==="buildings");const inst=institutionAt({},picked.geometry);if(inst){select(institutionPoint(institutions.indexOf(inst)));return}select({buildingInfo:true,name:b?.properties.name||b?.properties.housename||tr("Адрес здания не указан"),xy:e.lngLat.toArray(),zoom:map.getZoom()});return}
  const civic=hits.find(f=>f.source==='esx-civic');if(civic){select(institutionPoint(civic.properties.i));return}
  const f=hits.find(f=>f.properties.name)
  const xy=e.lngLat.toArray()
  select({name:f?.properties['name:'+lang]||f?.properties['name_'+lang]||f?.properties.name||tr('Точка ')+xy[1].toFixed(4)+', '+xy[0].toFixed(4),xy,zoom:map.getZoom()})
 })
 $('country').onclick=()=>{
  manual=false
  popup?.remove()
  document.querySelector('aside input:focus')?.blur()
  collapseMap()
  map.stop().resize()
  const {clientWidth:w,clientHeight:h}=map.getContainer()
  const portrait=w<=720 && h>w
  // Allow room around the country for the panel and narrow phone screens.
  map.setMinZoom(4)
  map.setMaxBounds(portrait ? [[119,16],[136,55]] : [[102,24],[145,47]])
  const padding=portrait
   ? {left:16,right:52,top:Math.min(194,h*0.31),bottom:32}
   : {left:Math.min(448,w*0.46),right:Math.min(76,w*0.14),top:Math.min(80,h*0.2),bottom:Math.min(48,h*0.1)}
  map.fitBounds([[124.55,33.1],[131.9,38.65]],{padding,bearing:0,pitch:0,duration:1700})
 }
 $('mode').classList.toggle('active',auto);$('mode').textContent=auto?'3D':'2D'
 $('mode').onclick=()=>{
  if(!map.getLayer('building-3d'))return
  auto=!auto;manual=false
  $('mode').classList.toggle('active',auto);$('mode').textContent=auto?'3D':'2D'
  if(map.getLayer('picked-volume'))map.setLayoutProperty('picked-volume','visibility',auto?'visible':'none');map.setLayoutProperty('building-3d','visibility',auto?'visible':'none')
  map.setLayerZoomRange('building',13,auto?15:22)
  map.dragRotate[auto?'enable':'disable']()
  const z=auto?Math.max(16,map.getZoom()):map.getZoom()
  map.easeTo({zoom:z,pitch:auto?pitch(z):0,bearing:auto?-20:0,duration:900})
 }
 $('north').onclick=()=>{manual=false;map.easeTo({bearing:0,pitch:auto?pitch(map.getZoom()):0})}
 for(const key of ['plus','minus'])$(key).onclick=()=>{const z=map.getZoom()+(key==='plus'?1:-1);map.easeTo({zoom:z,pitch:auto&&!manual?pitch(z):map.getPitch()})}
}
if(location.hash==='#daiso')render('daiso')
document.onkeydown=e=>{if(e.key==='F5'){e.preventDefault();$('refresh').click()};if(e.ctrlKey&&e.key==='f'){e.preventDefault();input.focus()}if(e.key==='Escape')popup?.remove()}
document.addEventListener("DOMContentLoaded",()=>init().catch(e=>{console.error(e);hint(tr('Не удалось запустить карту. Проверьте поддержку WebGL и нажмите F5.'))}))







function companyRow(p,key){
  const row=el('button','','row'),label=el('span',tr(p.name))
  if(p.sub)label.append(el('small',subText(p.sub)+(p.xy?'':' · '+tr('без метки'))));if(p.store)row.classList.add('red')
  addDistance(label,p)
  row.append(el('i',key==='saved'?'★':key==='places'?'◆':p.name[0]),label)
  row.onclick=()=>{document.querySelectorAll('.row').forEach(b=>b.classList.remove('selected'));row.classList.add('selected');if(!p.xy){document.querySelector('.info')?.remove();const box=el('div','','info');details(p,box);sharePlace(p,box);row.after(box);box.scrollIntoView({block:'nearest'});return}go(p)}
  return row
}
