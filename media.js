self.oninstall=()=>self.skipWaiting()
self.onactivate=e=>e.waitUntil(clients.claim())
self.onfetch=e=>{
 const url=e.request.url
 if(!url.startsWith(self.registration.scope)||!/[.](jpg|png|mp4|woff2)$/.test(url))return
 e.respondWith((async()=>{
 const client=await clients.get(e.clientId),channel=new MessageChannel()
 const pass=await new Promise(r=>{channel.port1.onmessage=m=>r(m.data);client.postMessage('key',[channel.port2]);setTimeout(()=>r(null),4000)})
 if(!pass)return new Response('',{status:403})
 const raw=Uint8Array.from(atob(pass.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt())
 const k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',raw),'AES-GCM',false,['decrypt'])
 const data=new Uint8Array(await (await fetch(url+'.bin')).arrayBuffer())
 const name=decodeURIComponent(url.slice(self.registration.scope.length))
 const body=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12),additionalData:new TextEncoder().encode(name)},k,data.slice(12))
 const headers={'Content-Type':url.endsWith('woff2')?'font/woff2':url.endsWith('mp4')?'video/mp4':url.endsWith('jpg')?'image/jpeg':'image/png','Cache-Control':'no-store','Accept-Ranges':'bytes'}
 const m=/bytes=(\d+)-(\d*)/.exec(e.request.headers.get('range'))
 if(!m)return new Response(body,{headers})
 const end=Math.min(body.byteLength-1,Number(m[2]||body.byteLength-1))
 headers['Content-Range']='bytes '+m[1]+'-'+end+'/'+body.byteLength
 return new Response(body.slice(+m[1],end+1),{status:206,headers})
 })())
}
