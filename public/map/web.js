const localMode=false
const compactMap=matchMedia('(max-width:720px)')
function collapseMap(){
 if(compactMap.matches&&!document.querySelector('section').hidden)document.getElementById('fold').click()
}
const logo=document.querySelector('header img')
const home=document.createElement('a')
home.href='/services'
logo.replaceWith(home)
home.append(logo)
let lastQuery=0
const atlas={
 refresh(){
  const url=new URL(location.href)
  url.searchParams.set('lang',localStorage.getItem('esx-map-lang')||lang)
  location.replace(url)
  if(url.href===location.href)location.reload()
 },
 style:async()=> (await fetch('liberty.json')).json(),
 locate:()=>new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(
  ({coords})=>resolve({xy:[coords.longitude,coords.latitude],accuracy:coords.accuracy}),reject,{timeout:12000})),
 async search(q){
  if(Date.now()-lastQuery<1300)throw Error('wait')
  lastQuery=Date.now()
  const params=new URLSearchParams({format:'jsonv2',countrycodes:'kr',limit:'6','accept-language':lang+',ko,en',q})
  const res=await fetch('https://nominatim.openstreetmap.org/search?'+params)
  if(!res.ok)throw Error('search')
  return (await res.json()).map(p=>({name:p.name||p.display_name,sub:p.display_name,xy:[+p.lon,+p.lat],zoom:17}))
 },
 async buildings(){
  const res=await fetch('https://overturemaps-extras-us-west-2.s3.amazonaws.com/?list-type=2&delimiter=/&prefix=tiles/')
  const releases=[...(await res.text()).matchAll(/<Prefix>tiles\/(\d{4}-\d\d-\d\d\.\d+)\//g)]
  if(!releases.length)throw Error('No building archive')
  return releases.map(m=>m[1]).sort().pop()
 }
}
const install=document.createElement('button')
install.id='installMap'
install.textContent='↓  '+({ru:'Установить',en:'Install',ko:'설치',zh:'安装',vi:'Cài đặt'})[lang]
let promptEvent
if(!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone){
 document.getElementById('refresh').before(install)
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e})
 window.addEventListener('appinstalled',()=>install.remove())
}
install.onclick=async()=>{
 menu(false)
 if(promptEvent){
  const event=promptEvent
  promptEvent=null
  try{await event.prompt();return}catch{}
 }
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 const help=document.createElement('dialog')
 help.className='installHelp'
 const heading=document.createElement('b')
 heading.textContent='ESX Korea Map'
 const info=document.createElement('p')
 info.textContent=ios?({ru:'Safari → Поделиться → На экран «Домой» → Добавить',en:'Safari → Share → Add to Home Screen → Add',ko:'Safari → 공유 → 홈 화면에 추가 → 추가',zh:'Safari → 分享 → 添加到主屏幕 → 添加',vi:'Safari → Chia sẻ → Thêm vào MH chính → Thêm'})[lang]:
 ({ru:'В меню Chrome или Edge выберите установку приложения. На телефоне откройте ⋮ → «Добавить на главный экран».',en:'Chrome or Edge → Install app / Add to Home screen',ko:'Chrome 또는 Edge → 앱 설치 / 홈 화면에 추가',zh:'Chrome 或 Edge → 安装应用 / 添加到主屏幕',vi:'Chrome hoặc Edge → Cài đặt ứng dụng / Thêm vào màn hình chính'})[lang]
 const close=document.createElement('button')
 close.className='primary'
 close.textContent='OK'
 close.onclick=()=>help.close()
 help.onclose=()=>help.remove()
 help.append(heading,info,close)
 document.body.append(help)
 help.showModal()
}
