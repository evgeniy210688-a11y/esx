function details(p,body){
 const address=tr(p.address),subtitle=p.sub?subText(p.sub):''
 const normalize=value=>value.normalize('NFC').replace(/\s+/g,' ').trim()
 if(subtitle&&normalize(subtitle)!==normalize(address))body.append(el('small',subtitle))
 body.append(el('small',address))
 if(/[가-힣]/.test(p.address)){
  const copy=el('button',tr('Скопировать адрес'),'copyAddress')
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(p.address);copy.textContent=tr('Адрес скопирован')}catch{copy.textContent=tr('Выделите адрес вручную')}}
  body.append(copy)
 }
 if(p.phone){
  const phone=String(p.phone).trim()
  const number=phone.replace(/[\s().–—-]/g,'')
  const row=el('div','','placePhone')
  row.append(el('strong',phone))
  if(/^\+?\d{7,15}$/.test(number)){
   const call=el('a',tr('Позвонить'),'placeCall')
   call.href='tel:'+number
   if(location.protocol==='file:'){call.target='_blank';call.rel='noopener'}
   row.append(call)
  }
  body.append(row)
 }
 function link(label,url){const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener';body.append(a)}
 if(!localMode&&p.url)link(tr('Карточка в ESX ↗'),p.url)
}
function companiesLayer(layer,points,brandColor){
 const shops=layer==="shops"||!!brandColor
 let pts=points.filter(p=>p.xy&&(shops||matchesCategory(p)))
 const source={type:'geojson',cluster:true,clusterRadius:36,clusterMaxZoom:17,data:{type:'FeatureCollection',features:pts.map((p,i)=>({type:'Feature',properties:{i,name:p.name},geometry:{type:'Point',coordinates:p.xy}}))}}
 map.addSource(layer,source)
 if(!shops){
  updatePins=()=>{
   pts=window.companies.filter(p=>p.xy&&matchesCategory(p))
   map.getSource('esx').setData({type:'FeatureCollection',features:pts.map((p,i)=>({
    type:'Feature',properties:{i,name:p.name},geometry:{type:'Point',coordinates:p.xy}
   }))})
  }

 }
 map.addLayer({id:layer+'-dots',source:layer,type:'circle',paint:{'circle-color':['case',['has','point_count'],brandColor||(shops?'#bd1533':'#5836da'),brandColor||(shops?'#ed213b':'#1557df')],'circle-radius':['case',['has','point_count'],17,9],'circle-stroke-width':2.5,'circle-stroke-color':'white'}})
 map.addLayer({id:layer+'-count',source:layer,type:'symbol',filter:['has','point_count'],layout:{'text-field':['to-string',['get','point_count']],'text-font':['Noto Sans Regular'],'text-size':14,'text-allow-overlap':true},paint:{'text-color':'white'}})
 map.addLayer({id:layer+'-name',source:layer,type:'symbol',minzoom:14,filter:['!', ['has','point_count']],layout:{'text-field':['get','name'],'text-font':['Noto Sans Regular'],'text-size':13,'text-anchor':'top','text-offset':[0,1.1]},paint:{'text-color':brandColor||(shops?'#bd1533':'#1733a2'),'text-halo-color':'white','text-halo-width':2}})
 for(const id of [layer+'-dots',layer+'-name']){
 map.on('mouseenter',id,()=>map.getCanvas().style.cursor='pointer')
 map.on('mouseleave',id,()=>map.getCanvas().style.cursor='')
 }
 map.on('click',async e=>{
 if(map.queryRenderedFeatures(e.point).some(f=>f.source==='metro'))return;const f=map.queryRenderedFeatures(e.point,{layers:[layer+'-dots',layer+'-name']})[0]
 if(!f || map.queryRenderedFeatures(e.point).find(a=>/^(shops|esx)-/.test(a.layer.id))?.source!==layer)return
 if(f.properties.cluster){
 const src=map.getSource(layer),id=f.properties.cluster_id
 const entries=await src.getClusterLeaves(id,200,0)
 input.value='';render(shops?'daiso':'org',entries.map(a=>pts[a.properties.i]))
 map.easeTo({center:f.geometry.coordinates,zoom:Math.min(18,await src.getClusterExpansionZoom(id)),offset:[140,0]})
 }else{
 const p=pts[f.properties.i],near=pts.filter(a=>(shops||matchesCategory(a))&&Math.hypot(a.xy[0]-p.xy[0],a.xy[1]-p.xy[1])<0.00005)
 if(near.length>1)render(shops?'daiso':'org',near)
 go(p)
 }
 })
 if(layer==="shops"&&!showStores.checked)showStores.onchange()
}
let me
$('locate').onclick=async()=>{
 const b=$('locate'),s=$('status')
 b.disabled=true;s.hidden=false;s.textContent=tr('Определяем местоположение…')
 const p=await getPositionOnce()
 setDistanceOrigin(p)
 b.disabled=false
 if(!p||p.xy[0]<119||p.xy[0]>136||p.xy[1]<28||p.xy[1]>43){
 s.textContent=tr('Моё местоположение')+' — '+({ru:'Проверьте доступ к геолокации',ko:'위치 권한을 확인하세요',zh:'请检查定位权限',vi:'Kiểm tra quyền vị trí',en:'Check location permissions'})[lang]
 let settings=el('button',tr('Разрешения')),close=el('button','×')
 close.onclick=()=>s.hidden=true;s.append(close);return
 }
 collapseMap();s.hidden=true;me?.remove();popup?.remove()
 me=new maplibregl.Marker({element:el('div','','mypos')}).setLngLat(p.xy).addTo(map)
 me.setPopup(new maplibregl.Popup({offset:17}).setText(tr('Вы здесь · точность около ')+Math.ceil(p.accuracy)+tr(' м'))).togglePopup()
 manual=false
 map.flyTo({center:p.xy,zoom:Math.min(16,Math.max(6,Math.log2(35000000/Math.max(1,p.accuracy)))),pitch:0,offset:compactMap.matches?[0,55]:[135,0],duration:1300})
}
function findCompanies(q){
 const words=q.trim().toLowerCase().replace(/дайсо|даисо|다이소/g,'daiso').split(/\s+/)
 return findChain(q).concat([...(selectedCategories.size?groups.org:window.companies),...(!selectedCategories.size||selectedCategories.has(shopCategory)?groups.daiso:[])].filter(p=>words.every(w=>(p.name+' '+p.address+' '+p.sub+' '+subText(p.sub)+' '+(p.phone||'')).toLowerCase().includes(w))))
}
$('showStores').onchange=()=>{
 for(const id of ['shops-dots','shops-name','shops-count'])if(map?.getLayer(id))map.setLayoutProperty(id,'visibility',$('showStores').checked?'visible':'none')
 popup?.remove()
}

async function enhance(){
 const ver=await atlas.buildings()
 const url='https://overturemaps-extras-us-west-2.s3.amazonaws.com/tiles/'+ver+'/buildings.pmtiles'
 const protocol=new pmtiles.Protocol()
 const archive=new pmtiles.PMTiles(url)
 await archive.getHeader()
 protocol.add(archive);maplibregl.addProtocol('pmtiles',protocol.tile)
 map.addSource('overture',{type:'vector',tiles:['pmtiles://'+url+'/{z}/{x}/{y}'],minzoom:13,maxzoom:14,bounds:[124,32.9,132,38.8],attribution:'<a href="https://overturemaps.org/attribution/" target="_blank">© Overture Maps</a>'})
 const h=['case',['>', ['to-number',['get','height'],0],0],['to-number',['get','height']],['>', ['to-number',['get','num_floors'],0],0],['*',3.1,['to-number',['get','num_floors']]],6]
 const common={source:'overture','source-layer':'building',minzoom:13,filter:['!=',['get','is_underground'],true]}
 addBuildingLayer({...common,id:'kr-base',type:'fill',paint:{'fill-color':'#dedfe6','fill-outline-color':'#b7bfd0'}},'building')
 addBuildingLayer({...common,id:'kr-volume',type:'fill-extrusion',minzoom:14,paint:{'fill-extrusion-height':['interpolate',['linear'],['zoom'],14,0,15.7,h],'fill-extrusion-color':['interpolate',['linear'],h,0,'#dce4e7',12,'#c5d4e0',55,'#c5d4ee',160,'#8cb1ee'],'fill-extrusion-opacity':0.96}},'building-3d')
 function syncBuildings(){if(official)return;
  const available=map.getZoom()>=13&&map.querySourceFeatures('overture',{sourceLayer:'building'}).length>0
  for(const [id,show] of [['kr-volume',auto],['building',!available],['building-3d',auto&&!available]]){
   const value=show?'visible':'none'
   if(map.getLayoutProperty(id,'visibility')!==value)map.setLayoutProperty(id,'visibility',value)
  }
 }
 fallback=syncBuildings;map.on('idle',syncBuildings)
 $('mode').addEventListener('click',syncBuildings)
}


let official=false,fallback=()=>{}
function localBuildings(){
 const blank={type:'FeatureCollection',features:[]}
 map.addSource('mois',{type:'geojson',promoteId:'objectid',data:blank,attribution:'© MOIS Korea · Esri Korea'})
 addBuildingLayer({id:'mois-flat',type:'fill',source:'mois',minzoom:16,paint:{'fill-color':'#b4c2ce','fill-outline-color':'#a4b0c4'}},'building')
 const height=['*',3.2,['max',1,['to-number',['get','gro_flo_co'],2]]]
 addBuildingLayer({id:'mois-volume',type:'fill-extrusion',source:'mois',minzoom:16,paint:{'fill-extrusion-height':height,'fill-extrusion-color':['interpolate',['linear'],height,3,'#dbe3e5',15,'#c3d1e0',65,'#bed1f4',160,'#84b0f9'],'fill-extrusion-opacity':.97}},'building-3d')
 function visible(id,on){
 if(map.getLayer(id)&&map.getLayoutProperty(id,'visibility')!==(on?'visible':'none'))map.setLayoutProperty(id,'visibility',on?'visible':'none')
 }
 function show(on){
 official=on
 visible('mois-volume',on&&auto);visible('mois-flat',on)
 for(const id of ['building','building-3d','kr-base','kr-volume'])visible(id,!on&&(auto||['building','kr-base'].includes(id)))
 if(!on)fallback()
 }
 let controller,timer
 async function update(){
 clearTimeout(timer);controller?.abort()
 if(map.getZoom()<16){show(false);return}
 controller=new AbortController()
 const signal=controller.signal
 timer=setTimeout(async()=>{
 const b=map.getBounds(),[x,y]=map.getCenter().toArray()
 const bounds=[Math.max(b.getWest(),x-.018),Math.max(b.getSouth(),y-.015),Math.min(b.getEast(),x+.018),Math.min(b.getNorth(),y+.015)]
 const matches=new Map()
 async function load([w,s,e,n],depth){
 const params=new URLSearchParams({geometry:[w,s,e,n].join(','),geometryType:'esriGeometryEnvelope',inSR:4326,outSR:4326,spatialRel:'esriSpatialRelIntersects',outFields:'sig_cd,emd_cd,bsi_zon_no,objectid,street_name,house_number,gro_flo_co,building_name',geometryPrecision:7,f:'geojson'})
 const res=await fetch('https://portal.esrikr.com/arcgis/rest/services/MOIS_KR_Buildings_v2/FeatureServer/0/query?'+params,{signal,cache:'no-store'})
 const d=await res.json()
 if(d.features.length>=1000||d.exceededTransferLimit||d.properties?.exceededTransferLimit){
 if(depth>=5)throw Error('Area too large')
 const m=(w+e)/2,k=(s+n)/2
 const halves=e-w>n-s?[[w,s,m,n],[m,s,e,n]]:[[w,s,e,k],[w,k,e,n]]
 for(const part of halves)await load(part,depth+1)
 return
 }
 for(const f of d.features){
 const a=f.properties
 a.name=[a.building_name,a.street_name,a.house_number].filter(Boolean).join(' ')
 matches.set(a.objectid,f)
 }
 }
 try{
 await load(bounds,0)
 if(signal.aborted)return
 map.getSource('mois').setData({...blank,features:[...matches.values()]})
 show(matches.size>0)
 }catch(e){if(!signal.aborted){console.warn('MOIS',e.message);show(false)}}
 },180)
 }
 map.on('moveend',update)
 $('mode').addEventListener('click',()=>show(official))
 update()
}
function buildingRecord(a,xy,geometry=activeHouse?.geometry){
 const inst=institutionAt(a,geometry)
 const prefix=districts[a.sig_cd+a.emd_cd]||districts[a.sig_cd]
 const address=a.street_name&&a.house_number?[prefix,a.street_name,a.house_number].filter(Boolean).join(' '):null
 return {buildingInfo:true,name:civicName(inst?.[0])||a.building_name||(address?tr('Адрес здания'):tr('Адрес здания не указан')),address,sub:[inst?institutionTypes[inst[1]]:null,a.bsi_zon_no?tr('Индекс ')+a.bsi_zon_no:'',a.gro_flo_co>0?tr('Этажей — ')+a.gro_flo_co:''].filter(Boolean).join(' · '),xy,zoom:Math.max(17,map.getZoom())}
}
function showAddress(a,xy){
 const record=buildingRecord(a,xy)
 if(record.address) rememberBuilding(record)
 select(record)
}
async function lookupAddress(xy){
 select({name:tr('Ищем адрес…'),xy,zoom:map.getZoom()})
 const current=popup
 try{
 const params=new URLSearchParams({geometry:xy.join(','),geometryType:'esriGeometryPoint',inSR:4326,returnGeometry:false,outFields:'street_name,house_number,building_name,sig_cd,emd_cd,bsi_zon_no,gro_flo_co',f:'json'})
 const r=await fetch('https://portal.esrikr.com/arcgis/rest/services/MOIS_KR_Buildings_v2/FeatureServer/0/query?'+params,{signal:AbortSignal.timeout(5000),cache:'no-store'})
 const data=await r.json()
 if(current===popup&&current.isOpen())showAddress(data.features?.[0]?.attributes||{},xy)
 }catch{if(current===popup&&current.isOpen())select({buildingInfo:true,name:tr('Не удалось загрузить адрес'),xy,zoom:map.getZoom()})}
}

function appendMapLinks(p,body){
 const address=p.address?.split(',')[0].trim()
 if(!address&&!p.xy)return
 const coords=p.xy&&p.xy[1]+','+p.xy[0]
 const query=encodeURIComponent(address||p.mapName||coords)
 const row=el('div','','externalMaps')
 const kakao=!address&&coords?'https://map.kakao.com/link/map/'+encodeURIComponent((p.name||address||'ESX').replaceAll(',',' '))+','+coords:'https://map.kakao.com/link/search/'+query
 for(const [label,url] of [['Kakao Map',kakao],['Naver Map','https://map.naver.com/p/search/'+query]]){
  const a=el('a',label+' ↗')
  a.href=url
  a.target='_blank'
  a.rel='noopener noreferrer'
  row.append(a)
 }
 body.append(row)
}
function sharePlace(p,body){
 appendMapLinks(p,body)
 const link=p.url||(p.xy?'https://www.google.com/maps/search/?api=1&query='+p.xy[1]+','+p.xy[0]:null)
 if(!link)return
 const button=el('button',tr('Поделиться'),'sharePlace')
 button.onclick=async()=>{
  if(navigator.share){
   try{await navigator.share({title:p.name,text:p.name,url:link});return}
   catch(e){if(e.name==='AbortError')return}
  }
  try{
   await navigator.clipboard.writeText(link)
   button.textContent=tr('Ссылка скопирована')
   setTimeout(()=>button.textContent=tr('Поделиться'),2400)
  }catch{
   const field=el('input','')
   field.readOnly=true;field.value=link;button.replaceWith(field);field.select()
  }
 }
 body.append(button)
}
const shopCategory='Магазины и продукты'
const selectedCategories=new Set()
let updatePins=()=>{}
const matchesCategory=p=>p.categories.some(c=>selectedCategories.has(c))
const categoryOptions=()=>[...new Set(window.companies.flatMap(p=>p.categories))].sort((a,b)=>tr(a).localeCompare(tr(b),lang))
function syncCategories(){
 groups.org=window.companies.filter(matchesCategory)
 const list=$('clearCategory')
 list.hidden=tab!=='org'
 updateCompanyHeading()
 list.textContent=tab==='org'?'‹ '+tr('Категории'):tr('Компании')+' · '+groups.org.length+' ›'
 updatePins()
}
function filterCategory(value){
 if(selectedCategories.has(value))selectedCategories.delete(value)
 else selectedCategories.add(value)
 request++;input.value='';popup?.remove()
 if(value===shopCategory){
  $('showStores').checked=selectedCategories.has(shopCategory)
  $('showStores').onchange()
 }
 syncCategories()
 for(const b of $('rows').querySelectorAll('.categoryOption')){
  const c=b.dataset.category
  if(c===value)expandCompanies(b,c,true)
 }
}
$('clearCategory').onclick=()=>{
 if(tab==='org')$('org').click()
 else {request++;input.value='';render('org');$('rows').scrollTop=0}
}
groups.org=[]
$('showStores').checked=location.hash==='#daiso'
$('org').onclick=()=>{
 menu(false);request++;input.value=''
 drawCategories()
}
function updateCompanyHeading(){
 const heading=$('rows').querySelector('.poiHeading')
 if(!heading)return
 heading.disabled=!groups.org.length
 heading.textContent=tr('Компании')+' ESX'+(groups.org.length?' · '+groups.org.length+' ›':'')
 heading.onclick=()=>$('clearCategory').click()
}
function drawCategories(){
 render('categories',[])
 const rows=$('rows')
 rows.replaceChildren();$('org').classList.add('active')
 const options=categoryOptions()
 mapFilters.draw(rows)
 updateCompanyHeading()
 for(const c of options){
  const b=el('button',tr(c),'categoryOption')
  b.dataset.category=c
  b.setAttribute('aria-pressed',String(selectedCategories.has(c)))
  b.onclick=()=>filterCategory(c)
  rows.append(b)
  expandCompanies(b,c,false)
 }
 rows.scrollTop=0
}
let activeHouse
function clearHouse(){
 if(!activeHouse)return
 if(activeHouse.target)map.removeFeatureState(activeHouse.target,'picked')
 else for(const id of ['picked-flat','picked-volume'])if(map.getLayer(id))map.removeLayer(id)
 activeHouse=null
}
function pickHouse(f,xy){
 clearHouse()
 const ids=f.source==='mois'?['mois-flat','mois-volume']:f.source==='overture'?['kr-base','kr-volume']:['building','building-3d']
 const target=f.id==null?null:{source:f.source,sourceLayer:f.sourceLayer,id:f.id}
 const color='#759efa'
 if(target){
  for(const id of ids){
   const key=map.getLayer(id).type+'-color'
   const base=map.getPaintProperty(id,key)
   if(!JSON.stringify(base).includes('"picked"'))
    map.setPaintProperty(id,key,['case',['boolean',['feature-state','picked'],false],color,base])
  }
  map.setFeatureState(target,{picked:true})
 }else{
  if(!map.getSource('picked'))map.addSource('picked',{type:'geojson',data:f.toJSON()})
  else map.getSource('picked').setData(f.toJSON())
  map.addLayer({id:'picked-flat',type:'fill',source:'picked',paint:{'fill-color':color}},map.getLayer('esx-dots')?'esx-dots':undefined)
  map.addLayer({id:'picked-volume',type:'fill-extrusion',source:'picked',layout:{visibility:auto?'visible':'none'},paint:{'fill-extrusion-height':map.getPaintProperty(ids[1],'fill-extrusion-height'),'fill-extrusion-color':color}},map.getLayer('esx-dots')?'esx-dots':undefined)
 }
 activeHouse={target,xy,geometry:f.geometry}
}
function houseContains(geometry,[x,y]){
 function inside(ring){
  let hit=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[c,d]=ring[j]
   if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit
  }
  return hit
 }
 const polygons=geometry.type==='Polygon'?[geometry.coordinates]:geometry.type==='MultiPolygon'?geometry.coordinates:[]
 return polygons.some(poly=>inside(poly[0])&&!poly.slice(1).some(inside))
}
function buildingCompanies(p,body){
 const parts=s=>s?.normalize('NFC').match(/([^\s,]+(?:로|길))\s*(\d+(?:-\d+)?)(?![\d-])/)
 const addr=parts(p.address)
 const tenants=window.companies.filter(c=>{
  const other=parts(c.address)
  if(addr&&other){
   if(addr[1]!==other[1]||addr[2]!==other[2])return false
   if(c.xy)return maplibregl.LngLat.convert(p.xy).distanceTo(maplibregl.LngLat.convert(c.xy))<350
   const region=s=>s.trim().replace(/^(\S{2})(특별시|광역시|특별자치도|도)/,'$1').replace(/\s+/g,'')
   return region(p.address.slice(0,addr.index))!==''&&region(p.address.slice(0,addr.index))===region(c.address.slice(0,other.index))
  }
  return c.xy&&activeHouse?.geometry&&houseContains(activeHouse.geometry,c.xy)
 })
 if(!tenants.length)return
 const list=el('div','','houseCompanies')
 list.append(el('b',['В этом здании','건물 내 업체','In this building','楼内商户','Trong tòa nhà này'][locales.indexOf(lang)]))
 for(const c of tenants){
  const btn=el('button',tr(c.name)+'  ›')
  btn.onclick=()=>select(c.xy?c:{...c,xy:p.xy,zoom:p.zoom})
  list.append(btn)
 }
 body.append(list)
}


if(location.hash!=='#daiso')$('org').click()

collapseMap()

const recentBuildings=new Map()
function addressKey(value){
 return value.normalize('NFKC').trim().replace(/[–—−]/g,'-').replace(/\s*-\s*/g,'-').replace(/[\s,]+/g,' ')
}
function rememberBuilding(record){
 const key=addressKey(record.address)
 recentBuildings.delete(key)
 recentBuildings.set(key,record)
 if(recentBuildings.size>50)recentBuildings.delete(recentBuildings.keys().next().value)
}
function parseRoad(value){
 const key=addressKey(buildingAddress(value))
 const prefix=Object.values(districts).filter(v=>key.startsWith(v+' ')).sort((a,b)=>b.length-a.length)[0]
 if(!prefix)return null
 const match=key.slice(prefix.length+1).match(/^([가-힣0-9A-Za-z.· -]+(?:로|길))\s+(\d+(?:-\d+)?)$/)
 if(!match)return null
 const codes=Object.keys(districts).filter(k=>districts[k]===prefix&&/^\d+$/.test(k))
 if(!codes.length)return null
 return {key,street:match[1],number:match[2],codes:[...new Set(codes.map(k=>k.slice(0,5)))]}
}
async function findBuildings({key,street,number,codes}){
 const where="sig_cd IN ('"+codes.join("','")+"') AND street_name='"+street+"' AND house_number='"+number+"'"
 const params=new URLSearchParams({where,outFields:'sig_cd,emd_cd,bsi_zon_no,objectid,street_name,house_number,gro_flo_co,building_name',outSR:4326,f:'geojson'})
 const response=await fetch('https://portal.esrikr.com/arcgis/rest/services/MOIS_KR_Buildings_v2/FeatureServer/0/query?'+params,{signal:AbortSignal.timeout(6000)})
 const data=await response.json()
 return data.features.flatMap(({geometry,properties})=>{
  if(!geometry)return []
  const ring=geometry.type==='Polygon'?geometry.coordinates[0]:geometry.coordinates[0][0]
  const bounds=new maplibregl.LngLatBounds()
  for(const point of ring)bounds.extend(point)
  const center=bounds.getCenter().toArray()
  const xy=houseContains(geometry,center)?center:ring[0]
  const record=buildingRecord(properties,xy,geometry)
  if(!record.address||addressKey(record.address)!==key)return []
  return [{...record,zoom:18}]
 })
}

// Keep category lists, local search and the clustered layer on the same snapshot.
const companySnapshotKey='esx-map-companies-v1'
const bundledCompanies=window.companies
function applyDirectory(rows){
 const places=new Map(bundledCompanies.filter(p=>p.xy).map(p=>[p.address,p.xy]))
 // Interior points verified against MOIS footprints. Comments give object IDs.
 for(const [address,xy] of [
  ["경기도 화성시 만세구 향남읍 삼천병마로 207, 2층",[126.9100964,37.131651]], // 1708482
  ["경기도 안산시 단원구 고잔로 108, 대동조이월드 4층 405호",[126.838036,37.318553]], // 978704
  ["서울시 영등포구 도림로 127-4, 백산빌딩 2, 3층",[126.8962916,37.4930825]], // 6182413
  ["충청남도 아산시 온천대로 834",[126.9349167,36.777012]], // 9469406
  ["서울특별시 중구 마른내로 159-8",[127.0059065,37.5649747]], // 5761839
  ["경기도 화성시 향남읍 발안남로 55 번길 4-9",[126.9046875,37.1310458]], // 1733663
  ["충남 아산시 신창면 읍내리 479",[126.9344327,36.775968]], // 9468395
  ["서울특별시 중구 남대문로 120, 그레이츠청계 4층",[126.9830496,37.5679258]], // 5775861
  ["인천광역시 연수구 연수동 565-3",[126.6767653,37.4202689]], // 6609902
  ["충청북도 청주시 흥덕구 봉명로 149번길 26, 1층",[127.4579858,36.6406797]], // 10170727
  ["충북 청주시 서원구 1순환로 627 치하 101호",[127.4598238,36.6375653]], // 10121208
  ["충청북도 청주시 흥덕구 월명로 13번길 10-1, 1층(복대동)",[127.4524935,36.6359554]], // 10180101
  ["경상북도 경주시 한빛길 10번길 26, 1층",[129.2059297,35.8528362]], // 3658906
  ["인천광역시 연수구 연수동 493-6, 1층",[126.6810117,37.4249986]], // 6612378
  ["경기도 안산시 단원구 화랑로122, 상가2동 109호",[126.8019047,37.3255083]], // 978671
  ["경기 안산시 상록구 용신로 240",[126.8488741,37.3031093]], // 937711
  ["충청남도 아산시 둔포면 둔포리 399",[127.0391047,36.9273998]], // 9471725
  ["충청남도 아산시 둔포면 둔포로 46",[127.0399878,36.9274313]], // 9471731
  ["경기도 화성시 만세구 장안면 기아자동차로 788",[126.8152858,37.0755128]], // 1716156
  ["구지읍 응암리1179-2 RE:BORN, Daegu, South Korea",[128.414304,35.6529159]], // 5173249
  ["경기도 고양시 일산동구 무궁화로 43-50, 우인아크리움빌 335호",[126.7670314,37.6650739]], // 1040731
  ["경기도 안산시 상록구 성안2길 25",[126.8397279,37.3023702]], // 941277
 ])places.set(address,xy)
 const byBuilding=new Map()
 for(const [address,xy] of places){
  const key=buildingAddress(address)
  if(!byBuilding.has(key))byBuilding.set(key,xy)
  else if(String(byBuilding.get(key))!==String(xy))byBuilding.set(key,null)
 }
 const current=rows.map(row=>{
  const address=row.address?.trim()||''
  if(!/^\/services\//.test(row.path)||!Array.isArray(row.categories))throw Error('Bad listing')
  return {name:row.name,sub:[row.city,row.categories[0]].filter(Boolean).join(' · '),
   categories:row.categories,address:/[0-9]/.test(address)?address:'Адрес уточняйте у компании',
   phone:row.phone,url:'https://www.88esx.com'+row.path,xy:places.get(address)||byBuilding.get(buildingAddress(address))||null,zoom:17}
 })
 window.companies=current
 for(const c of selectedCategories)if(!current.some(p=>p.categories.includes(c)))selectedCategories.delete(c)
 syncCategories()
 const top=$('rows').scrollTop, folded=panel.hidden
 if(tab==='categories')drawCategories()
 else if(tab==='org')render('org')
 else if(tab==='results'&&input.value&&document.activeElement===input)input.oninput()
 if(folded&&!panel.hidden)$('fold').click()
 $('rows').scrollTop=top
}
let lastSnapshot='',syncing=false,lastSync=0
function loadSnapshot(raw){
 if(!raw||raw===lastSnapshot)return
 const rows=JSON.parse(raw)
 if(!Array.isArray(rows))return
 applyDirectory(rows)
 lastSnapshot=raw
}
async function syncCompanies(){
 if(syncing||!navigator.onLine||document.hidden||Date.now()-lastSync<10000)return
 syncing=true
 try{
  const url=location.protocol==='file:'?'https://www.88esx.com/api/services/map':'/api/services/map'
  const res=await fetch(url,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)})
  if(!res.ok)return
  const raw=await res.text()
  loadSnapshot(raw)
  lastSync=Date.now()
  localStorage.setItem(companySnapshotKey,raw)
 }catch(error){console.warn('ESX directory sync',error)}
 finally{syncing=false}
}
try{loadSnapshot(localStorage.getItem(companySnapshotKey))}catch{}
const initialDirectory = syncCompanies()
async function openDirectoryPlace(){
 const params=new URLSearchParams(location.search)
 const path=params.get('place')
 const address=params.get('address')?.trim()
 if(!path&&!address)return
 const initialRequest=request
 await initialDirectory
 if(request!==initialRequest||popup||map.isMoving())return
 const place=window.companies.find(p=>p.url==='https://www.88esx.com'+path)
 if(address&&(!place?.xy||addressKey(place.address)!==addressKey(address))){
  input.value=address
  document.querySelector('form').requestSubmit()
  return
 }
 if(!place){render('results',[],tr('Ничего не найдено. Попробуйте корейское название или адрес с номером дома.'));return}
 if(place.xy){
  input.value=place.name
  render('results',[place])
  go(place)
 }else{
  input.value=place.address&&/[0-9]/.test(place.address)?place.address:place.name
  document.querySelector('form').requestSubmit()
 }
}
setInterval(syncCompanies,60000)
window.addEventListener('online',syncCompanies)
document.addEventListener('visibilitychange',syncCompanies)
window.addEventListener('focus',syncCompanies)

// Keep the user's position in memory only. All distances are calculated locally.
let distanceOrigin=null, distanceRequest=null, nextDistanceCheck=0
const distanceWords={
 ru:['по прямой','км','м'],ko:['직선거리','km','m'],en:['straight line','km','m'],
 zh:['直线距离','公里','米'],vi:['đường chim bay','km','m']
}[lang]
function drawDistance(node){
 node.hidden=!distanceOrigin
 if(!distanceOrigin){node.textContent='';return}
 const meters=distanceOrigin.distanceTo(maplibregl.LngLat.convert(node.destination))
 const [caption,km,m]=distanceWords
 const value=meters<1000?Math.round(meters):meters/1000
 node.textContent='≈ '+value.toLocaleString(lang,{maximumFractionDigits:1})+' '+(meters<1000?m:km)+' · '+caption
}
function setDistanceOrigin(position){
 distanceOrigin=position?.xy?.every(Number.isFinite)?maplibregl.LngLat.convert(position.xy):null
 nextDistanceCheck=Date.now()+(distanceOrigin?60000:15000)
 document.querySelectorAll('.esx-distance').forEach(drawDistance)
}
function getPositionOnce(){
 if(!distanceRequest)distanceRequest=atlas.locate().catch(()=>null).finally(()=>{distanceRequest=null})
 return distanceRequest
}
async function refreshDistance(){
 if(document.hidden||Date.now()<nextDistanceCheck||!document.querySelector('section:not([hidden]) .esx-distance,.maplibregl-popup .esx-distance'))return
 nextDistanceCheck=Date.now()+15000
 if(location.protocol!=='file:'){
  const access=await navigator.permissions?.query({name:'geolocation'}).catch(()=>null)
  if(access?.state!=='granted'){
   if(access?.state==='denied')setDistanceOrigin(null)
   return
  }
  access.onchange=()=>{if(access.state!=='granted')setDistanceOrigin(null)}
 }
 setDistanceOrigin(await getPositionOnce())
}
function addDistance(parent,p){
 if(!p.xy||!(p.categories||p.store||p.chain||p.url||p.guide))return
 const node=el('small','','esx-distance')
 node.destination=p.xy
 parent.append(node)
 drawDistance(node)
 if(Date.now()>=nextDistanceCheck&&!distanceQueued){
  distanceQueued=true
  queueMicrotask(()=>{distanceQueued=false;refreshDistance()})
 }
}
let distanceQueued=false
document.addEventListener('visibilitychange',refreshDistance)

function addBuildingLayer(layer,before){
 if(layer.type==='fill-extrusion')layer.paint['fill-extrusion-opacity']=1
 desktopNight.prepare(layer)
 map.addLayer(layer,before)
}

function highlightPlace(place,card){
 const xy=place.xy
 function sync(){
  if(card!==popup||!card.isOpen()||map.isMoving()||map.getZoom()<14)return
  const id=official?'mois-flat':map.getLayer('kr-base')&&map.getLayoutProperty('kr-base','visibility')!=='none'?'kr-base':'building'
  const layer=map.getLayer(id)
  if(!layer)return
  const source=layer.source
  if(activeHouse?.xy===xy&&activeHouse.target?.source===source&&map.getFeatureState(activeHouse.target)?.picked)return
  const features=map.querySourceFeatures(source,{sourceLayer:layer.sourceLayer})
  let f=features.find(item=>houseContains(item.geometry,xy))
  // A roof click projects to the ground behind the facade in tilted 3D.
  if(source==='mois'&&place.buildingInfo&&place.address){
   const sameAddress=item=>{
    const {street_name,house_number}=item.properties
    return street_name&&house_number&&buildingAddress(place.address).endsWith(street_name+' '+house_number)
   }
   if(!f||!sameAddress(f)){
    const matches=features.filter(sameAddress)
    f=matches.length&&matches.every(item=>item.id===matches[0].id)?matches[0]:null
   }
  }
  if(!f||activeHouse?.xy===xy&&!activeHouse.target&&f.id==null)return
  f.source=source
  f.sourceLayer=layer.sourceLayer
  pickHouse(f,xy)
 }
 function loaded(e){
  if(e.sourceId==='mois'&&e.sourceDataType==='content')sync()
 }
 map.on('moveend',sync)
 map.on('sourcedata',loaded)
 map.on('idle',sync)
 card.once('close',()=>{
  map.off('moveend',sync)
  map.off('sourcedata',loaded)
  map.off('idle',sync)
 })
 sync()
}

function expandCompanies(b,c,animate){
 const active=selectedCategories.has(c)
 b.setAttribute('aria-pressed',String(active))
 b.setAttribute('aria-expanded',String(active))
 let box=b.nextElementSibling
 const exists=box?.classList.contains('companyFold')
 if(!exists){
  if(!active)return
  box=el('div','','companyFold')
  box.style.overflow='hidden'
  const list=el('div','','categoryCompanies')
  for(const p of window.companies.filter(p=>p.categories.includes(c)).sort((a,b)=>a.name.localeCompare(b.name,lang)))list.append(companyRow(p,'org'))
  box.append(list)
  b.after(box)
 }
 box.inert=!active
 cancelAnimationFrame(box.frame)
 if(!animate||matchMedia('(prefers-reduced-motion: reduce)').matches){
  if(!active)box.remove()
  else box.style.height=''
  return
 }
 const start=exists?box.getBoundingClientRect().height:0
 box.style.height=start+'px'
 const full=box.scrollHeight
 const target=active?full:0
 const duration=Math.max(120,(active?460:360)*Math.abs(target-start)/Math.max(full,1))
 let elapsed=0,previous
 function step(now){
  if(!box.isConnected)return
  // Keep slow map frames from skipping most of the reveal.
  if(previous!==undefined)elapsed+=Math.min(32,now-previous)
  previous=now
  const t=Math.min(1,elapsed/duration)
  const progress=t*t*(3-2*t)
  box.style.height=(start+(target-start)*progress)+'px'
  if(t<1)box.frame=requestAnimationFrame(step)
  else if(active)box.style.height=''
  else box.remove()
 }
 box.frame=requestAnimationFrame(step)
}

function buildingAddress(address){
 return address.normalize('NFKC').trim().replace(/\s+/g,' ')
  .replace(/([로길])\s*(\d+)\s*번길/g,'$1$2번길')
  .replace(/([로길])\s*(\d+(?:-\d+)?)(?:\s*,.*|\s+(?:지하\s*|B)?\d+\s*(?:층|호|F).*)?$/i,'$1 $2')
}
