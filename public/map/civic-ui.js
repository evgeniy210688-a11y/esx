const institutionTypes={
 ru:['Школа','Полиция','Почта','Пожарная служба','Библиотека','Суд','Администрация','Детский сад','Центр здоровья'],
 ko:['학교','경찰','우체국','소방서','도서관','법원','행정기관','유치원','보건소'],
 en:['School','Police','Post office','Fire station','Library','Court','Local office','Kindergarten','Health center'],
 zh:['学校','警察局','邮局','消防站','图书馆','法院','行政机关','幼儿园','保健所'],
 vi:['Trường học','Cảnh sát','Bưu điện','Cứu hỏa','Thư viện','Tòa án','Hành chính','Mẫu giáo','Trung tâm y tế']
}[lang]
const civicGrid=new Map()
institutions.forEach(([, ,x,y],i)=>{
 const cell=Math.floor(x*100)*10000+Math.floor(y*100)
 if(!civicGrid.has(cell))civicGrid.set(cell,[])
 civicGrid.get(cell).push(i)
})
function civicArea(w,s,e,n){
 const result=[]
 for(let i=Math.floor(w*100);i<=Math.floor(e*100);i++)
  for(let j=Math.floor(s*100);j<=Math.floor(n*100);j++){
   const group=civicGrid.get(i*10000+j)
   if(group)result.push(...group)
  }
 return result
}
function institutionAt(a,geometry){
 if(String(a.sig_cd)==='41591'&&a.street_name==='행정서로2길'&&String(a.house_number)==='21')return institutions[0]
 if(!geometry||!['Polygon','MultiPolygon'].includes(geometry.type))return
 const bounds=new maplibregl.LngLatBounds()
 for(const p of geometry.coordinates.flat(geometry.type==='Polygon'?1:2))bounds.extend(p)
 const matches=civicArea(bounds.getWest(),bounds.getSouth(),bounds.getEast(),bounds.getNorth())
  .map(i=>institutions[i]).filter(([,,x,y])=>houseContains(geometry,[x,y]))
 if(matches.length===1)return matches[0]
}
function institutionPoint(i){
 const [name,k,x,y]=institutions[i]
 return {name,sub:institutionTypes[k],xy:[x,y],zoom:18,institution:true,
  ...(i===0?{address:'경기도 화성시 만세구 향남읍 행정서로2길 21',buildingInfo:true}:{})}
}
function findInstitutions(q){
 const term=q.trim().toLowerCase()
 if(term.length<2||!/[а-яa-z가-힣一-龥]/i.test(term))return []
 const hits=[]
 for(let i=0;i<institutions.length&&hits.length<40;i++){
  if(institutions[i][0].toLowerCase().includes(term))hits.push(institutionPoint(i))
 }
 return hits
}
function addInstitutions(){
 const source='esx-civic'
 map.addSource(source,{type:'geojson',data:{type:'FeatureCollection',features:[]},
 attribution:'<a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors · ODbL</a>'})
 map.addLayer({id:source,type:'symbol',source,minzoom:15,layout:{
  'text-field':['get','name'],'text-font':['Noto Sans Regular'],'text-size':13,
  'text-padding':5,'text-max-width':11
 },paint:{'text-color':'#244284','text-halo-color':'#f5faff','text-halo-width':2}})
 function update(){
  if(map.getZoom()<15)return
  const {lng,lat}=map.getCenter()
  const features=civicArea(lng-.09,lat-.08,lng+.09,lat+.08).map(i=>{
   const [name,,x,y]=institutions[i]
   return {type:'Feature',properties:{name,i},geometry:{type:'Point',coordinates:[x,y]}}
  })
  map.getSource(source).setData({type:'FeatureCollection',features})
 }
 map.on('moveend',update)
 update()
}
