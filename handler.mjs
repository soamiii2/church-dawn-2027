function link(url,label,fallback){
  return url ? '<a class="media" target="_blank" rel="noopener" href="'+encodeURI(url)+'">'+label+'</a>' : '<span>'+fallback+'</span>';
}
function songPlayer(url) {
 const fallback=link(url,'YouTube에서 듣기','주제찬양 영상 준비 중');
 const videoId=url && new URL(url).pathname.slice(1);
 if(!/^[A-Za-z0-9_-]{11}$/.test(videoId))return fallback;
 return '<iframe class="song-player" title="특새 주제찬양 재생" src="https://www.youtube-nocookie.com/embed/'+videoId+'?playsinline=1" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'+fallback;
}
async function saveReflection(req,env,u,group){
 if(req.method!=='POST')return new Response(null,{status:405});
 if(req.headers.get('Origin')!==u.origin)return new Response(null,{status:403});
 const data=await req.json().catch(()=>null);
 if(!data||typeof data.body!=='string'||!data.body.trim()||data.body.length>1500||!/^[-a-f0-9]{36}$/i.test(data.id))return new Response(null,{status:400});
 await env.store.addReflection(data.id,group,data.body.trim());
 return new Response(null,{status:204});
}
export default {async fetch(req,env){
 const u=new URL(req.url),path=u.pathname;
 if(path==='/api/reflections')return saveReflection(req,env,u,'home');
 if(path==='/'||path==='/admin/prayers')return overview(req,env,u,path==='/admin/prayers');
 const prayerDay=days.find(d=>path==='/prayers/'+d[0]);
 if(prayerDay)return receivePrayer(req,env,u,prayerDay[0]);
 const index=days.findIndex(d=>path==='/day/'+d[0]);
 if(index<0)return new Response('페이지를 찾을 수 없습니다.',{status:404});
 const [slug,day,title,verse,elder]=days[index];
 const nav=days.map(([key,w],i)=>'<a href="/day/'+key+'" '+(index===i?'aria-current="page"':'')+'><b>'+w+'요일</b><span>1.'+String(4+i).padStart(2,'0')+'</span></a>').join('');
 const fields={NAV:nav,DATE:4+index,DAY:day,TITLE:title,VERSE:verse,ELDER:elder,DIST:index+1,SLUG:slug,SONG:songPlayer(media.song),REPLAY:link(media.replays[slug],'설교 다시보기','예배 후 영상 링크가 등록됩니다.')};
 return new Response(page.replace(/%%([A-Z]+)%%/g,(_,key)=>fields[key]),{headers:{'Content-Type':'text/html; charset=utf-8'}});
}};
