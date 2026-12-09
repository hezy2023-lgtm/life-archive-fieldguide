const CACHE='life-atlas-mobile-shell-8919c95b9d9a';
const BASE=new URL('./',self.location.href);
const paths=['./','manifest.webmanifest','base.css','home.css','journal.css','growth.css','world.css','model.js','home.js','journal.js','world.js','growth.js','shell.js','assets/dusk-map.svg','assets/mark.svg','assets/icon192.png','assets/icon512.png'];
const files=new Set(paths.map(p=>new URL(p,BASE).href));
async function expected(response,url) {
  if(!response.ok)return false;
  if(response.redirected){
    const final=new URL(response.url);
    if(url.pathname!==BASE.pathname||final.origin!==BASE.origin||![BASE.pathname,new URL('index.html',BASE).pathname].includes(final.pathname))return false;
  }
  const type=response.headers.get('Content-Type')||'';
  if(url.href.endsWith('/index.html')||url.pathname===BASE.pathname)return type.includes('html')&&(await response.clone().text()).includes('id="app-scroll"');
  if(url.pathname.endsWith('.css'))return type.includes('css');
  if(url.pathname.endsWith('.js'))return /javascript|ecmascript/.test(type);
  if(url.pathname.endsWith('.webmanifest'))return type.includes('json')||type.includes('manifest');
  return type.startsWith('image/');
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await Promise.all(paths.map(async path=>{
    const url=new URL(path,BASE),r=await fetch(url,{credentials:'same-origin',cache:'reload'});
    if(!(await expected(r,url)))throw Error('Uncacheable mobile asset');
    const clean=r.redirected?new Response(await r.arrayBuffer(),{headers:r.headers,status:r.status,statusText:r.statusText}):r;
    await cache.put(url.href,clean);
  }));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('life-atlas-mobile-shell-')&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==BASE.origin)return;
  const isIndex=url.pathname===BASE.pathname||url.pathname===new URL('index.html',BASE).pathname;
  if(!isIndex&&!files.has(url.href))return;
  event.respondWith((async()=>{
    try{return await fetch(event.request)}
    catch{
      const cache=await caches.open(CACHE),cached=await cache.match(isIndex?BASE.href:url.href);
      return cached||Response.error();
    }
  })());
});
