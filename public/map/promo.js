const directoryPromo=(()=>{
 const box=document.createElement('div')
 box.className='promoBox'
 const locale=lang==='vi'?'en':lang
 const label=s=>s.split('|')[locales.indexOf(lang)]
 const make=(tag,cls,text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e}
 const controls=make('div','promoTools'),link=make('a','banner'),counter=make('small','')
 link.target='_blank';link.rel='noopener noreferrer';link.lang=locale
 controls.append(make('strong','',label('Реклама|광고|Ads|广告|Quảng cáo')+' · ESX'),counter)
 const layers=promoCards.map(({key,image,bg})=>{
  const layer=make('span','layer'),img=new Image()
  layer.style.background=bg
  img.src=image;img.alt='';img.draggable=false
  layer.append(img)
  if(key==='klondike'){
   const logo=make('span','clubLogo'),pic=new Image()
   pic.src='club-logo.jpg';pic.alt='';logo.append(pic);layer.append(logo)
  }
  if(locale!=='ru'||['klondike','park','moto'].includes(key)){
   const copy=make('span','copy')
   copy.dataset.campaign=key
   for(const line of promoCopy[locale][key])copy.append(make('span','',line))
   layer.append(copy)
  }
  layer.setAttribute('aria-hidden','true')
  link.append(layer)
  return layer
 })
 let index=0,visible=false
 function show(step){
  const old=index
  index=(index+step+layers.length)%layers.length
  layers.forEach((l,i)=>{
   l.dataset.previous=String(old===i&&old!==index)
   l.dataset.active=String(i===index)
  })
  const card=promoCards[index]
  link.href=card.url
  link.setAttribute('aria-label',promoCopy[locale][card.key].join(' · '))
  counter.textContent=(index+1)+' / '+layers.length
 }
 for(const dir of [-1,1]){
  const b=make('button','',dir<0?'‹':'›')
  b.title=dir<0?label('Назад|이전|Previous|上一条|Trước'):label('Далее|다음|Next|下一条|Tiếp')
  b.onclick=()=>show(dir)
  controls.append(b)
 }
 box.append(controls,link)
 show(0)
 new IntersectionObserver(([entry])=>visible=entry.intersectionRatio>.5,{threshold:[0,.5,1]}).observe(box)
 setInterval(()=>{
  if(visible&&!document.hidden&&!box.matches(':hover,:has(:focus-visible)')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)show(1)
 },8000)
 return ()=>box
})()
