// MEE 자가평가 작성도구 — 오프라인용 서비스 워커 (build 4026b711a4a8)
// 하는 일: 도구 화면(index.html)과 아이콘을 이 기기에 담아 둔다. 열 때는 담아 둔 것을 바로 보여 주고(인터넷이 없어도 열림),
//          인터넷이 되면 뒤에서 새 판을 받아 바꿔 둔다(새 판은 다음에 열 때 보인다). 쓴 내용·사진은 건드리지 않는다(그것은 브라우저 저장소에 따로 있다).
const C='mee-writer-cache-1';
const BASE=new URL('./',self.location).pathname;
const FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin!==self.location.origin||!u.pathname.startsWith(BASE))return;                       // 이 도구의 폴더 밖은 손대지 않는다
  const page=r.mode==='navigate'||u.pathname===BASE||u.pathname===BASE+'index.html';
  const key=page?new URL('./',self.location).href:u.origin+u.pathname;
  e.respondWith((async()=>{const c=await caches.open(C);const hit=await c.match(key);
    const net=fetch(page?new Request(key,{cache:'no-cache'}):r).then(x=>{if(x&&x.ok&&x.type==='basic')c.put(key,x.clone());return x}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    const x=await net;return x||new Response('인터넷에 연결되어 있지 않고, 이 기기에 담아 둔 도구도 없습니다. 인터넷이 되는 곳에서 한 번 열어 주세요.',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}})})())});
