const guideLabel=s=>s.split('|')[locales.indexOf(lang)]
const guideNames={
 zoo:guideLabel('Зоопарки|동물원|Zoos|动物园|Vườn thú'),
 aqua:guideLabel('Аквапарки|워터파크|Water parks|水上乐园|Công viên nước'),
 civic:guideLabel('Госучреждения|공공기관|Government offices|政府机构|Cơ quan nhà nước'),
 embassy:guideLabel('Посольства|대사관|Embassies|大使馆|Đại sứ quán')
}
const guideRegion=new Intl.DisplayNames([lang],{type:'region'})
function placeButtons(){
 const grid=el('div','','placeGrid')
 for(const [key,title] of Object.entries(guideNames)){
  const b=el('button',title)
  b.dataset.guide=key
  b.onclick=()=>openGuide(key)
  grid.append(b)
 }
 $('rows').append(grid)
}
function guidePoint(p,key){
 const country=p.code&&guideRegion.of(p.code)
 const name=country||(lang==='ko'?p.ko:p[lang]||p.en||p.ko)
 const sub=country?guideLabel('Посольство|대사관|Embassy|大使馆|Đại sứ quán')+' · '+p.ko:name===p.ko?guideNames[key]:p.ko
 return {name,sub,mapName:p.ko,xy:p.xy,zoom:country?17:15.8,guide:true,institution:true}
}
function openGuide(key){
 const center=map?.getCenter()||{lng:126.9784,lat:37.567}
 const dist=p=>((p.xy[0]-center.lng)*.8)**2+(p.xy[1]-center.lat)**2
 const items=[]
 if(key==='civic'){
  institutions.forEach(([name,k],i)=>{
   if([1,3,5,6].includes(k)&&!/관리사무소|아파트|관리소|카와우소 시청|베어글스 서울시청|모모유부 시청/.test(name))items.push({...institutionPoint(i),guide:true})
  })
 }else for(const p of placeData[key])items.push(guidePoint(p,key))
 items.sort(key==='embassy'?(a,b)=>a.name.localeCompare(b.name,lang):(a,b)=>dist(a)-dist(b))
 function page(start){
  render('places',items.slice(start,start+30))
  const rows=$('rows'),back=el('button','‹  '+tr('Места')+' · '+guideNames[key]+' ('+items.length+')','adBack')
  back.onclick=()=>$('places').click()
  rows.prepend(back)
  if(key!=='embassy'){
   const refresh=el('button',guideLabel('От центра карты ↻|지도 중심 기준 ↻|From map center ↻|按地图中心排序 ↻|Từ tâm bản đồ ↻'),'adBack')
   refresh.onclick=()=>openGuide(key)
   back.after(refresh)
  }
  for(const offset of [start-30,start+30]){
   if(offset<0||offset>=items.length)continue
   const range=(offset+1)+'–'+Math.min(offset+30,items.length)
   const b=el('button',offset<start?'‹ '+range:range+' ›','adBack')
   b.onclick=()=>page(offset)
   rows.append(b)
  }
  rows.scrollTop=0
 }
 page(0)
}
const guideSearchText=value=>value.normalize('NFKC').toLowerCase().replaceAll('ё','е').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const guideSearchIndex=(()=>{
 const regions=locales.map(locale=>new Intl.DisplayNames([locale],{type:'region'}))
 const aliases={
  embassy:'посольство посольства embassy 대사관 大使馆 đại sứ quán',
  zoo:'зоопарк зоопарки zoo 동물원 动物园 vườn thú',
  aqua:'аквапарк аквапарки water park waterpark 워터파크 水上乐园 công viên nước'
 }
 const cases={EE:'Эстонии',HN:'Гондураса',EU:'Евросоюза ЕС',SD:'Судана',SL:'Сьерра-Леоне',KZ:'Казахстана',MA:'Марокко',JO:'Иордании',RU:'России РФ Российской Федерации',UZ:'Узбекистана',US:'США Америки',KR:'Кореи'}
 return Object.entries(placeData).flatMap(([key,items])=>items.map(p=>{
  const names=[p.ko,p.ru,p.en]
  if(p.code)names.push(cases[p.code],...regions.map(region=>region.of(p.code)))
  return {p,key,text:guideSearchText([aliases[key],...names].join(' '))}
 }))
})()
function findGuidePlaces(query){
 const q=guideSearchText(query)
 if(q.length<2)return []
 const words=q.split(' ')
 return guideSearchIndex.filter(({text})=>words.every(word=>text.includes(word)))
  .map(({p,key})=>guidePoint(p,key))
}
