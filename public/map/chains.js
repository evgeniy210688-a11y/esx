const chains={
 gs:{label:'GS25',color:'#0079b6',match:/^(?:gs\s*25|gs|지에스25|джиэс25)/i},
 seven:{label:'7-Eleven',color:'#d35413',match:/^(?:7[ -]?(?:eleven|11)|eleven|세븐일레븐|севен[ -]?элевен)/i},
 cu:{label:'CU',color:'#7633ab',match:/^(?:cu|씨유|си ю)/i}
}
chains.emart={label:'emart24',color:'#a66a00',match:/^(?:e[ -]?mart|이마트|имарт|эмарт)\s*(?:24)?/i}
const chainBar=el('div','','chainBar')
document.querySelector('.storebar').after(chainBar)
function branches(key){
 const c=chains[key]
 return c.points??=chainData[key].map(([branch,address,x,y])=>({
  chain:key,name:c.label+(branch?' · '+branch:''),sub:address,address,xy:[x,y],zoom:18.5
 }))
}
function showChain(key,on){
 const c=chains[key],layer='shops-'+key
 c.button.setAttribute('aria-pressed',String(on))
 if(!map?.getLayer('shops-dots'))return
 if(on&&!map.getSource(layer))companiesLayer(layer,branches(key),c.color)
 for(const suffix of ['-dots','-count','-name'])if(map.getLayer(layer+suffix))map.setLayoutProperty(layer+suffix,'visibility',on?'visible':'none')
}
for(const [key,c] of Object.entries(chains)){
 const b=c.button=el('button',c.label)
 b.style.setProperty('--chain',c.color)
 b.setAttribute('aria-pressed','false')
 b.onclick=()=>showChain(key,b.getAttribute('aria-pressed')!=='true')
 chainBar.append(b)
}
function findChain(q){
 for(const [key,c] of Object.entries(chains)){
  const query=q.trim()
  if(!c.match.test(query))continue
  const terms=query.replace(c.match,'').trim().toLowerCase().split(/\s+/)
  const center=map?.getCenter()||{lng:126.978,lat:37.566}
  const distance=p=>((p.xy[0]-center.lng)*.8)**2+(p.xy[1]-center.lat)**2
  return branches(key).filter(p=>terms.every(t=>!t||(p.name+' '+p.address).toLowerCase().includes(t))).sort((a,b)=>distance(a)-distance(b)).slice(0,40)
 }
 const address=q.trim().replace(/화성시 향남읍/,'화성시 만세구 향남읍')
 if(/[로길]\s+\d+(?:-\d+)?$/.test(address)){
  return branches('emart').filter(p=>p.address.endsWith(address))
 }
 return []
}
