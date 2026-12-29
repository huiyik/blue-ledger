const prefix='blueledger-'+self.registration.scope+'-',cacheName=prefix+'v7'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 try{
  const cache=await caches.open(cacheName)
  const files=['./','index.html','style.css','scene.svg','app.js','manifest.json','180.png','192.png','512.png']
  await Promise.all(files.map(async file=>{
   const url=new URL(file,self.registration.scope)
   url.searchParams.set('release','7')
   const response=await fetch(url,{cache:'reload'})
   if(!response.ok)throw Error('Missing '+file)
   await cache.put(file,response)
  }))
  await self.skipWaiting()
 }catch(err){console.error('Offline cache failed',err);throw err}
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 try{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)}
 catch(err){console.error('Could not clear old cache',err)}
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
  try{
   const hit=await caches.match(e.request,{cacheName,ignoreSearch:true})
   if(hit)return hit
  }catch(err){console.error('Could not read offline cache',err)}
  try{return await fetch(e.request)}catch{return new Response('Offline files unavailable. Reconnect and refresh.',{status:503})}
 })())
})
