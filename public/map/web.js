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
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
const install=document.createElement('button')
install.id='installMap'
install.textContent='↓  '+({ru:'Установить',en:'Install',ko:'설치',zh:'安装',vi:'Cài đặt'})[lang]
if(ios)install.textContent='＋ '+({ru:'На экран «Домой»',en:'Add to Home Screen',ko:'홈 화면에 추가',zh:'添加到主屏幕',vi:'Thêm vào MH chính'})[lang]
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
 if(ios){showHomeSteps();return}
 const help=document.createElement('dialog')
 help.className='installHelp'
 const heading=document.createElement('b')
 heading.textContent='ESX Korea Map'
 const info=document.createElement('p')
 info.textContent=({ru:'В меню Chrome или Edge выберите установку приложения. На телефоне откройте ⋮ → «Добавить на главный экран».',en:'Chrome or Edge → Install app / Add to Home screen',ko:'Chrome 또는 Edge → 앱 설치 / 홈 화면에 추가',zh:'Chrome 或 Edge → 安装应用 / 添加到主屏幕',vi:'Chrome hoặc Edge → Cài đặt ứng dụng / Thêm vào màn hình chính'})[lang]
 const close=document.createElement('button')
 close.className='primary'
 close.textContent='OK'
 close.onclick=()=>help.close()
 help.onclose=()=>help.remove()
 help.append(heading,info,close)
 document.body.append(help)
 help.showModal()
}

function showHomeSteps(){
 const [title,share,menuHint,home,scrollHint,add,appHint,missing,edit,close]={
  ru:['Карта на экране «Домой»','Поделиться','В Safari нажмите этот значок. Если его нет, откройте меню рядом с адресом сайта.','На экран «Домой»','Прокрутите список действий вниз и выберите этот пункт.','Добавить','Если есть переключатель «Открыть как веб-приложение», включите его перед добавлением.','Нет пункта «На экран Домой»?','Внизу списка нажмите «Редактировать действия» и добавьте «На экран Домой».','Закрыть'],
  en:['Map on your Home Screen','Share','Tap this icon in Safari or open the menu beside the address.','Add to Home Screen','Scroll down and select this action.','Add','Turn on Open as Web App first if shown.','Missing this action?','Choose Edit Actions at the bottom and add Add to Home Screen.','Close'],
  ko:['홈 화면에 지도 추가','공유','Safari에서 이 아이콘이나 주소 옆의 메뉴를 누르세요.','홈 화면에 추가','아래로 스크롤해 이 항목을 선택하세요.','추가','웹 앱으로 열기가 보이면 먼저 켜세요.','항목이 없나요?','하단의 동작 편집에서 홈 화면에 추가를 선택하세요.','닫기'],
  zh:['将地图添加到主屏幕','分享','在 Safari 中点击此图标，或打开地址旁的菜单。','添加到主屏幕','向下滚动并选择此操作。','添加','如有“作为网页 App 打开”，请先开启。','找不到此选项？','在底部选择“编辑操作”，添加“添加到主屏幕”。','关闭'],
  vi:['Bản đồ trên màn hình chính','Chia sẻ','Trong Safari, chạm biểu tượng này hoặc mở menu cạnh địa chỉ.','Thêm vào MH chính','Cuộn xuống và chọn mục này.','Thêm','Bật Mở dưới dạng ứng dụng web nếu có.','Không thấy mục này?','Chọn Sửa tác vụ ở cuối danh sách và thêm mục này.','Đóng']
 }[lang]
 const sheet=document.createElement('dialog')
 sheet.className='iosSteps'
 sheet.setAttribute('aria-labelledby','iosTitle')
 sheet.innerHTML=`<div class="iosTitle"><img src="/esx-icon-192.png" alt="" width="44" height="44">
 <div><small>ESX Korea Map</small><strong id="iosTitle">${title}</strong></div>
 <button aria-label="${close}" autofocus>×</button></div>
 <ol>${[[share,menuHint,'M12 15V2m-5 5 5-5 5 5M7 10H4v12h16V10h-3'],
 [home,scrollHint,'M3 3h18v18H3zM7 12h10M12 7v10'],
 [add,appHint,'M4 12l5 5L20 6']].map(([label,hint,path],i)=>`
 <li><span>${i+1}</span><div><b>${label}</b><p>${hint}</p></div>
 <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></li>`).join('')}</ol>
 <details><summary>${missing}</summary><p>${edit}</p></details>`
 sheet.querySelector('button').onclick=()=>sheet.close()
 sheet.onclick=e=>{if(e.target===sheet)sheet.close()}
 sheet.onclose=()=>{sheet.remove();document.getElementById('menuBtn').focus()}
 document.body.append(sheet)
 sheet.showModal()
}
