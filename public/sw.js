self.addEventListener('push', event => {
 let data={};try{data=event.data?.json()??{};}catch{}
 const url=typeof data.url==='string' && /^\/messages\/[0-9a-f-]{36}$/i.test(data.url)?data.url:'/account';
 event.waitUntil(self.registration.showNotification('ESX',{body:typeof data.body==='string'?data.body:'New message in ESX',icon:'/esx-logo.png',badge:'/esx-logo.png',tag:data.tag||'esx-message',data:{url}}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const path=event.notification.data?.url;
 const url=new URL(typeof path==='string'&&/^\/messages\/[0-9a-f-]{36}$/i.test(path)?path:'/account',self.location.origin).href;
 event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(async windows=>{for(const win of windows){if(win.url===url)return win.focus();}return clients.openWindow(url);}));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.mode !== 'navigate' || request.method !== 'GET' ||
      url.origin !== self.location.origin ||
      !/^\/(?:[a-z]{2}\/)?services\/?$/.test(url.pathname)) return;
  event.respondWith(fetch(request).catch(() => new Response(
    `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>ESX</title><style>body{display:grid;place-content:center;text-align:center;min-height:95vh;font:16px system-ui;color:#172850;background:#f3f6ff}a{padding:14px;background:#254ada;color:white;border-radius:16px;text-decoration:none}</style>
    <h1>ESX</h1><p>Нет соединения · Offline</p><a href="">Повторить · Retry</a></html>`,
    {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
  )));
});
