// PC preview only. Store the exact original paints for the daylight switch.
const desktopNight=(()=>{
 const original=new Map()
 let night=localStorage.getItem('esxNight')!=='0'
 const button=document.createElement('button')
 button.id='nightSwitch'
 document.querySelector('.tools').prepend(button)
 const logo=document.querySelector('header img')
 const brand=document.createElement('span')
 brand.className='nightBrand'
 logo.replaceWith(brand)
 brand.append(logo)
 function ui(){
  document.documentElement.classList.toggle('night',night)
  button.textContent=night?'☀':'☾'
  button.title=({ru:'Ночная тема',ko:'야간 모드',en:'Night mode',zh:'夜间模式',vi:'Chế độ ban đêm'})[lang]
  button.setAttribute('aria-label',button.title)
  button.setAttribute('aria-pressed',String(night))
 }
 ui()
 function colors({id,type,layout}){
  if(id.startsWith('picked')||id.startsWith('esx')||/shops|metro|rail-stop/.test(id))return
  if(type==='symbol'&&id.includes('shield'))return {'icon-opacity':0.13,'text-color':'#bac8db','text-halo-color':'#16243a','text-halo-width':1}
  if(type==='background')return {'background-color':'#101c30'}
  if(type==='raster')return {'raster-brightness-max':.23,'raster-saturation':-.65}
  if(type==='fill-extrusion')return {'fill-extrusion-color':['interpolate',['linear'],['max',['to-number',['get','render_height'],0],['to-number',['get','height'],0],['*',3.2,['to-number',['get','gro_flo_co'],0]]],0,'#243752',32,'#334d75',130,'#456397'],'fill-extrusion-opacity':1}
  if(id==='road_area_pattern')return {'fill-opacity':.14}
  if(type==='fill')return {'fill-color':/water/.test(id)?'#073954':/park|wood|grass|pitch|green/.test(id)?'#103c3c':/building|kr-base|mois/.test(id)?'#314663':'#14253a','fill-outline-color':'#192f45'}
  if(type==='line')return {'line-color':/casing/.test(id)?'#162338':/motorway|trunk|primary/.test(id)?'#c89760':/secondary|tertiary/.test(id)?'#84735f':/water/.test(id)?'#155177':/rail|boundary/.test(id)?'#657798':'#405775'}
  if(type==='symbol'&&layout?.['text-field']&&!/shield/.test(id))return {'text-color':/city|country/.test(id)?'#ffffff':'#c3d6ef','text-halo-color':'#0a1629','text-halo-width':1.5}
 }
 function prepare(layer){
  const values=colors(layer)
  if(!values)return
  layer.paint??={}
  const day={}
  for(const key in values)day[key]=layer.paint[key]??null
  original.set(layer.id,{day,values})
  if(night)Object.assign(layer.paint,values)
 }
 function attach(){
  window.dispatchEvent(new Event('desktop-map-ready'))
  button.onclick=()=>{
   night=!night
   localStorage.setItem('esxNight',night?'1':'0')
   ui()
   for(const [id,{day,values}] of original)if(map.getLayer(id)){
    for(const [key,value] of Object.entries(night?values:day))map.setPaintProperty(id,key,value)
   }

  }
 }
 return {prepare,attach}
})()
