// 강력 새로고침 & 새 버전 감지
// GitHub Pages는 index.html을 최대 10분 캐시하므로, 주소에 매번 다른 ?r= 값을 붙여 캐시를 우회한다.
const bust=()=>`${location.pathname}?r=${Date.now()}${location.hash}`;
const assetOf=html=>(html.match(/assets\/index-[\w-]+\.js/)||[])[0];

export async function hardReload(){
  try{
    if('serviceWorker' in navigator)for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();
    if(window.caches)for(const k of await caches.keys())await caches.delete(k);
    await fetch(bust(),{cache:'reload'});
  }catch{}
  location.replace(bust());
}

// 서버의 최신 index.html이 가리키는 JS 파일이 지금 실행 중인 것과 다르면 true
export async function hasUpdate(){
  try{
    const cur=assetOf(document.querySelector('script[type=module][src*="assets/index-"]')?.getAttribute('src')||'');
    if(!cur)return false; // 개발 서버
    const latest=assetOf(await (await fetch(bust(),{cache:'no-store'})).text());
    return !!latest&&latest!==cur;
  }catch{return false}
}

// 새로고침 후 주소창에 남은 ?r= 정리
export function cleanUrl(){
  const u=new URL(location.href);
  if(u.searchParams.has('r')){u.searchParams.delete('r');history.replaceState(null,'',u.pathname+u.search+u.hash)}
}

// 모든 데이터 지우고 강력 새로고침
export function resetAndReload(){
  try{localStorage.removeItem('class-advent-v1')}catch{}
  hardReload();
}
