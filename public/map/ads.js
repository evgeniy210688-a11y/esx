// Local demonstration inventory. ESX floats above open space. Other placements use roof coordinates.
;(()=>{
 const word=s=>s.split('|')[locales.indexOf(lang)]
 const title=word('Реклама|광고|Ads|广告|Quảng cáo')
 const demo=word('Демонстрация|미리보기|Preview|预览|Minh họa')
 const messages=[
 'Здесь может быть ваша реклама|이곳에 광고를 게재하세요|Your ad could be here|在这里投放您的广告|Đặt quảng cáo của bạn tại đây',
 'Ваш бренд на карте|지도 위의 브랜드|Your brand on the map|地图上的品牌|Thương hiệu trên bản đồ',
 'Ваша вывеска в ESX|ESX 광고판|Your sign on ESX|您的 ESX 广告牌|Biển hiệu trên ESX'
 ].map(word)
 const launcher=el('button',title,'adLauncher')
 launcher.id='ads'
 document.querySelector('nav').after(launcher)
 let city='',active=-1
 const rows=$('rows')
 const coinLabel=word('Неоновая монета ESX|ESX 네온 코인|ESX neon coin|ESX 霓虹币|Đồng xu neon ESX')
 const isCoin=(name,i)=>Boolean(adSites[name][i].brand)
 function makeCoin(){
  const stage=el('span','','coinStage')
  const rotor=el('span','','coinRotor')
  for(const side of ['front','back']){
   const face=el('span','','coinFace '+side)
   face.append(el('span','','coinLogo'))
   rotor.append(face)
  }
  // Tangent panels form a continuous bevel between the two faces.
  for(let j=0;j<48;j++){
   const edge=el('span','','coinEdge')
   edge.style.transform='rotateZ('+j*7.5+'deg) translateY(-79px) rotateX(90deg)'
   rotor.append(edge)
  }
  stage.append(rotor)
  return stage
 }
 const numbers=new Map(Object.values(adSites).flat().map(site=>[site,site.number]))
 const signs=[...messages,"LG Twin Towers"].map((msg,i)=>{
  const b=el('button','','roofSign')
  b.hidden=true
  b.style.setProperty('--neon',['#48eaff','#ff85da','#56ffd2','#ff6186'][i])
  b.append(el('i',''),el('span',msg))
  if(i===0||i===3)b.append(makeCoin())

  b.onclick=()=>focusSite(b.dataset.city,i)
  document.body.append(b)
  return b
 })
 function reset(){
  request++;input.value='';menu(false);popup?.remove();marker?.remove()
  render('ads',[]);rows.replaceChildren();rows.scrollTop=0
 }
 function choose(){
  reset();city='';active=-1
  rows.append(el('h3',word('Выберите город|도시 선택|Choose a city|选择城市|Chọn thành phố')))
  for(const name of Object.keys(adSites)){
   const b=el('button','','row adCity')
   b.append(el('span',tr(name)),el('small',adSites[name].length+'  ›'))
   b.onclick=()=>overview(name)
   rows.append(b)
  }
  draw()
 }
 function list(name,index){
  reset();city=name;active=index
  const back=el('button','‹  '+tr('Города'),'adBack')
  back.onclick=choose
  rows.append(back,el('h3',tr(name)),el('p',demo+' · '+adSites[name].length))
  adSites[name].forEach((site,i)=>{
   const b=el('button','','row adSite')
   b.setAttribute('aria-pressed',String(index===i))
   const text=el('span',site.address)
   text.append(el('small',site.brand==='LG'?'LG Twin Towers':isCoin(name,i)?coinLabel:messages[i]))
   b.append(el('i',numbers.get(site)),text)
   b.onclick=()=>focusSite(name,i)
   rows.append(b)
  })
  const all=el('button',word('Показать все|모두 보기|Show all|显示全部|Hiện tất cả'),'adBack')
  all.onclick=()=>overview(name);rows.append(all)
 }
 function overview(name){
  list(name,-1)
  const bounds=new maplibregl.LngLatBounds()
  for(const site of adSites[name])bounds.extend(site.xy)
  map.stop()
  manual=true
  map.once("moveend",()=>{manual=false})
  collapseMap();map.fitBounds(bounds,{bearing:0,pitch:0,maxZoom:16.5,duration:1150,padding:{top:120,bottom:85,left:compactMap.matches?20:Math.min(innerWidth*.45,420),right:95}})
 }
 function focusSite(name,i){
  list(name,i)
  const s=adSites[name][i]
  manual=false
  const zoom=s.lift&&auto?Math.max(16,Math.min(16.65,16.2+Math.log2(innerHeight/780))):17.2
  collapseMap();map.stop().flyTo({center:s.xy,zoom,pitch:auto?pitch(zoom):0,bearing:auto?-20:0,offset:[compactMap.matches?0:Math.min(innerWidth*.2,164),auto?Math.min(innerHeight*.39,(s.h+(s.lift||0))*1.35+(isCoin(name,i)?118:45)):35],duration:1150})
 }
 launcher.onclick=()=>{if(map)choose()}
 const coords=new Map()
 for(const sites of Object.values(adSites))for(const s of sites)coords.set(s,maplibregl.MercatorCoordinate.fromLngLat(s.xy))
 // Local axes: east, down, south. Project the entire solid with the map camera.
 function roofMatrix(t,coord,height,scale){
  const m=t.modelViewProjectionMatrix
  const unit=0.30*scale // metres per model pixel
  const px=unit*coord.meterInMercatorCoordinateUnits()*t.worldSize
  const x=coord.x*t.worldSize-84*px,y=coord.y*t.worldSize,z=height+208*unit
  const origin=[0,1,2,3].map(i=>m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12])
  const w=origin[3]
  const col=(i,k)=>[(m[i]+m[i+3])*t.width/2,(m[i+3]-m[i+1])*t.height/2,-m[i+3]*w,m[i+3]].map(v=>v*k/w)
  const base=[(1+origin[0]/w)*t.width/2,(1-origin[1]/w)*t.height/2,0,1]
  return 'matrix3d('+[...col(0,px),...col(8,-unit),...col(4,px),...base].join(',')+')'
 }
 function draw(){
  if(!map)return
  const z=map.getZoom(),t=map.transform
  const overviewing=tab==='ads'&&city&&active===-1&&z<=16.51
  const center=map.getCenter()
  let near=overviewing?city:null
  if(!overviewing&&z>=15.4){
   let best=0.06**2
   for(const name of Object.keys(adSites))for(const s of adSites[name]){
    const d=((s.xy[0]-center.lng)*.8)**2+(s.xy[1]-center.lat)**2
    if(d<best){best=d;near=name}
   }
  }
  signs.forEach((b,i)=>{
   b.classList.toggle('current',tab==='ads'&&near===city&&active===i)
   const site=near&&adSites[near][i]
   if(!site){b.hidden=true;return}
   const h=overviewing||!auto||z<15.7?0:site.lift||(localMode?7:site.h)
   const p=t.coordinatePoint(coords.get(site),h)
   b.hidden=!(p.x>0&&p.x<t.width&&p.y>0&&p.y<t.height)
   if(b.hidden)return
   const compact=overviewing||z<16||(!auto||(!isCoin(near,i)&&map.getPitch()<18))
   b.classList.toggle('compact',compact)
   const coin=isCoin(near,i)&&!compact
   b.classList.toggle('coin',coin)

   if(b.dataset.city!==near){
    b.dataset.city=near
    b.classList.toggle('lgSign',site.brand==='LG')
    b.children[1].textContent=site.brand==='ESX'?'ESX':site.brand==='LG'?'LG Twin Towers':messages[i]
    b.firstElementChild.textContent=numbers.get(site)
   }
   b.title='№ '+numbers.get(site)+' · '+tr(near)+' · '+site.address
   b.setAttribute('aria-label',(site.brand==='LG'?'LG Twin Towers':coin?coinLabel:messages[i])+' · '+b.title)
   const scale=compact?1:Math.min(1.36,Math.max(.65,2**((z-17)*.58)))
   b.style.transform=coin?roofMatrix(t,coords.get(site),h,site.brand==="ESX"?1.5:1):'translate('+p.x+'px,'+p.y+'px) translate(-50%,-100%) scale('+scale+')'
  })
 }
 function attach(){map.on('render',draw);draw()}
 if(map)attach();else window.addEventListener('desktop-map-ready',attach,{once:true})
})()
