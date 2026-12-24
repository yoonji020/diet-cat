// 새 버전을 먼저 받고, 3초 안에 안 오거나 인터넷이 없으면 저장해 둔 것을 쓴다
const C='diet-v10',F=["./", "c-alien.png", "c-black.png", "c-bread.png", "c-cheese.png", "c-gray.png", "c-pudding.png", "c-rainbow.png", "c-sushi.png", "cat.js", "food.js", "h-cap.png", "h-chef.png", "h-crown.png", "h-santa.png", "h-sprout.png", "icon-180.png", "icon-192.png", "icon-512.png", "icon-mask.png", "manifest.webmanifest", "more.js", "say.js", "three.min.js"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('diet-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const own=new URL(e.request.url).origin===location.origin;
 e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(e.request,{ignoreSearch:own});
  if(old&&!own)return old;
  const net=fetch(e.request,own?{cache:'no-cache'}:{}).then(r=>{if(r.ok||r.type==='opaque')e.waitUntil(c.put(e.request,r.clone()));return r});
  if(!old)return net;net.catch(()=>{});return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),3000))])})())});
