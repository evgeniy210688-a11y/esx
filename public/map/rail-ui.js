const metroButton=document.createElement('button')
let metroVisible=localStorage.metro!=='off'
const metroWords=[['Метро','Вход','Станция'],['지하철','출입구','역'],['Metro','Entrance','Station'],['地铁','出入口','车站'],['Tàu điện','Lối vào','Ga']][locales.indexOf(lang)]
const metroLayers=['metro-dot','metro-letter','metro-name','metro-door','metro-number']
function metroState(){
 metroButton.textContent=(metroVisible?'✓ ':'○ ')+metroWords[0]
 metroButton.setAttribute('aria-pressed',String(metroVisible))
}
metroState()
document.getElementById('refresh').before(metroButton)
metroButton.onclick=()=>{
 metroVisible=!metroVisible
 localStorage.metro=metroVisible?'on':'off'
 metroState()
 for(const id of metroLayers)if(map?.getLayer(id))map.setLayoutProperty(id,'visibility',metroVisible?'visible':'none')
}
const transitPoints=window.railData.map(([x,y,exit,ref,ko,en,zh,ru])=>{
 const alias=({'강남역':'Каннам','강남':'Каннам','서울역':'Сеульский вокзал','명동':'Мёндон','명동역':'Мёндон'})[ko]
 const station=({ru:ru||alias,ko,zh})[lang]||en||ko
 const door=metroWords[1]+(ref?' '+ref:'')
 const name=exit?[station,door].filter(Boolean).join(' · '):station||metroWords[2]
 return {name,sub:[metroWords[0],ko!==station?ko:''].filter(Boolean).join(' · '),transit:true,xy:[x,y],zoom:exit?18.5:16.5}
})
const metroIndex=transitPoints.map((p,i)=>[p.name,p.sub,...window.railData[i].slice(4)].join(' ').toLowerCase())
function findTransit(q){
 const s=q.trim().toLowerCase()
 if(s.length<2||/^\d+$/.test(s))return []
 const words=s.split(/\s+/)
 return transitPoints.filter((p,i)=>words.every(w=>metroIndex[i].includes(w))).sort((a,b)=>a.zoom-b.zoom).slice(0,50)
}
function addTransit(){
 map.addSource('metro',{type:'geojson',data:{type:'FeatureCollection',features:transitPoints.map((p,i)=>({
 type:'Feature',geometry:{type:'Point',coordinates:p.xy},properties:{i,name:p.name,exit:window.railData[i][2],ref:window.railData[i][3]||'E'}
 }))}})
 metroLayers.forEach((id,n)=>{
 const exit=n>=3,dot=n===0||n===3,label=n===2
 map.addLayer({id,source:'metro',type:dot?'circle':'symbol',minzoom:exit?16:label?13:12,
 filter:['==',['get','exit'],+exit],
 layout:{visibility:metroVisible?'visible':'none',...(!dot?{
 'text-field':label?['get','name']:exit?['get','ref']:'M','text-font':['Noto Sans Regular'],
 'text-size':label?13:exit?11:14,'text-allow-overlap':!label,'text-ignore-placement':!label,
 'text-offset':label?[0,1.65]:[0,0]}:{})},
 paint:dot?{'circle-radius':exit?10:11,'circle-color':exit?'#ffcd38':'#1856bf','circle-stroke-color':'white','circle-stroke-width':1.5}:
 {'text-color':label?'#123e80':exit?'#191e33':'white','text-halo-color':'white','text-halo-width':label?2:0}})
 })
}
