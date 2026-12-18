function safe(value) {
 return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function privatePage(content,status=200) {
 return new Response(content,{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer'}});
}
function shell(content,admin,home=false) {
 let header=page.slice(0,page.indexOf('<main>')).replace('href="#media">찬양 · 다시보기','href="/#media">주제찬양');
 if(home)header=header.replace('<h1>이제 역전되리라!</h1>','<h1 class="brush-title"><img src="/theme-brush.webp" alt="이제 역전되리라!" fetchpriority="high"></h1>');
 return header+'<main>'+content+'</main><footer>어스틴 주님의교회 · 2027 신년축복 특별새벽기도회 '+(admin?'<a href="/admin/prayers">관리자 기도제목</a>':'')+'</footer></html>';
}
async function overview(req,env,url,prayers) {
 const admin=env.admin;
 if(prayers&&!admin)return new Response('관리자 로그인이 필요합니다.',{status:401,headers:{'WWW-Authenticate':'Basic realm="Prayer admin", charset="UTF-8"','Cache-Control':'no-store'}});
 const before=Number(url.searchParams.get('before')||Number.MAX_SAFE_INTEGER);
 if(!Number.isSafeInteger(before)||before<1)return new Response(null,{status:400});
 const results=await env.store.list(prayers,before);
 const items=results.slice(0,20).map(item=>{
 const d=days.find(day=>day[0]===item.day);
 const date=d?'1월 '+(days.indexOf(d)+4)+'일 '+d[1]+'요일':'';
 return '<li><b class="meta">'+date+(prayers?' · '+safe(item.name):'')+'</b><div>'+safe(item.body)+'</div></li>';
 }).join('');
 const schedule='<h2>요일별 예배</h2><div class="schedule">'+days.map(([k,w,t,v],i)=>'<a href="/day/'+k+'"><span class="meta">1월 '+(4+i)+'일 '+w+'요일</span><strong>'+t+'</strong><small>'+v+'</small></a>').join('')+'</div>';
 const form=`<form id="share"><label>은혜기대<textarea required maxlength="1500" placeholder="이번 특새를 통해 기대하는 은혜를 나눠주세요."></textarea></label><div class="row"><button>익명으로 나누기</button><output></output></div></form>
 <script>
 const form=document.getElementById('share'),field=form.querySelector('textarea'),button=form.querySelector('button'),status=form.querySelector('output');
 let id;
 field.oninput=()=>{id=null};
 form.onsubmit=async event=>{
  event.preventDefault();const body=field.value.trim();
  if(!body){status.textContent='내용을 입력해주세요.';return}
  id=id||crypto.randomUUID();field.readOnly=true;button.disabled=true;
  try{
   const res=await fetch('/api/reflections',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({body,id})});
   if(!res.ok)throw Error();
   location.replace('/?shared=1#sharing');
  }catch{status.textContent='등록하지 못했습니다. 다시 시도해주세요.';field.readOnly=false;button.disabled=false}
 };
 </script>`;
 const song='<section class="card" id="media"><h2>주제찬양</h2>'+songPlayer(media.song)+'</section>';
 const feed='<section class="card" id="sharing"><h2>'+(prayers?'관리자 기도제목':'함께 나누는 은혜기대')+'</h2><p class="hint">'+(prayers?'성도님들이 이름과 함께 제출한 기도제목입니다.':'작성한 글은 이곳에 익명으로 공개됩니다.')+'</p>'+(prayers?'':form)+( !prayers && url.searchParams.has('shared')?'<p role="status">은혜기대를 등록했습니다.</p>':'')+(items?'<ul class="entries">'+items+'</ul>':'<p>'+(prayers?'아직 제출된 기도제목이 없습니다.':'첫 은혜기대를 나눠주세요.')+'</p>')+(results.length>20?'<a href="?before='+results[19].seq+'#sharing">이전 글 보기</a>':'')+'</section>';
 return privatePage(shell((prayers?'':schedule+song)+feed,admin,!prayers));
}
async function receivePrayer(req,env,url,day) {
 if(req.method!=='POST')return new Response(null,{status:405});
 if(req.headers.get('Origin')!==url.origin)return new Response(null,{status:403});
 const data=await req.json().catch(()=>null);
 if(!data||typeof data.name!=='string'||!data.name.trim()||data.name.length>80||typeof data.body!=='string'||!data.body.trim()||data.body.length>5000||typeof data.id!=='string'||!/^[-a-f0-9]{36}$/i.test(data.id))return new Response(null,{status:400});
 await env.store.addPrayer(data.id,day,data.name.trim(),data.body.trim());
 return new Response(null,{status:204,headers:{'Cache-Control':'no-store'}});
}
