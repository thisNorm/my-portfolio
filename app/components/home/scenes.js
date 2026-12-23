// All selectors refer to the trusted, server-rendered portfolio template.
export function startScenes(){
const aliases={projects:'dm',work:'dm',skills:'contact',awards:'voice',career:'field',experience:'field',view:'ai'}
const target=aliases[location.hash.slice(1)]
if(typeof target==='string')history.replaceState(null,'','#'+target)
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],pages=all('main>section');
for(const b of all('.terminal,.awards button,.photos button:not(#playTalk)'))b.onclick=()=>{const im=b.querySelector('img');$('#zoom img').src=im.src;$('#zoom img').alt=im.alt;$('#zoom').showModal()};
for(let i=0;i<100;i++){let v=document.createElement('i');v.style.height=10+85*Math.pow(Math.sin(i*.12),2)*Math.abs(Math.cos(i*2.18))+'%';v.style.animationDelay=-i*.13+'s';$('.sound').append(v)}
for(const sel of ['.ticket div','.talk p'])all(sel).forEach((v,i)=>v.style.setProperty('--d',(.12+i*.65)+'s'));
let current=0,still=false;
function motion(v){const wasActive=pages[current].classList.contains("active");still=v;document.body.classList.toggle('still',v);$('#pause').textContent=v?'모션 재생':'모션 정지';update();if(wasActive)enter(pages[current].id)}
// Wait for the actual demo, since a mobile chapter can span multiple screens.
const pendingDemos=new Map()
function cancelDemo(el){
 const pending=pendingDemos.get(el)
 if(!pending)return
 pending.observer.disconnect()
 pendingDemos.delete(el)
 el.classList.remove('waitingDemo')
}
function showDemo(selector,play){
 const el=$(selector)
 cancelDemo(el)
 if(still||innerWidth>950||!window.IntersectionObserver){play();return}
 const page=pages[current]
 const observer=new IntersectionObserver(entries=>{
   const entry=entries[entries.length-1]
   if(pendingDemos.get(el)?.observer!==observer||entry.intersectionRatio<.45)return
   cancelDemo(el)
   if(page===pages[current]&&!still)play()
 },{rootMargin:'-52px 0px -5% 0px',threshold:.45})
 pendingDemos.set(el,{observer})
 el.classList.add('waitingDemo')
 observer.observe(el)
}
document.addEventListener('click',event=>{
 if(!event.target.closest('button'))return
 for(const el of pendingDemos.keys())if(el.contains(event.target))cancelDemo(el)
},true)
const setup=()=>{
const bind=(id,fn)=>$(id).onclick=fn;
let running=false,queued=false,locked=false;
let off=false;
function deviceState(){
 $('#cut').textContent=off?'메인 복구':'메인 중단 시연';
 $('.board').innerHTML=off?'메인 중단<small>관리 화면 중지</small>':'메인 서버<small>리버스 프록시</small>';
 $('#localState').textContent=!running?'등록된 소리수집기 없음':off?'모듈 DB 사본으로 장치 확인 · 수신과 저장 지속':'등록 정보 복사 · 소리 모듈 수신 중';
 $('#register').disabled=off
}
bind('#cut',()=>{stop('devices');if(!off&&!running)register(true);off=!off;deviceState()});
let frame=0,since=0,plotWidth=0,plotHeight=0;
const canvas=$('#queuePlot'),ctx=canvas.getContext('2d');
function drawQueue(now){
 cancelAnimationFrame(frame);
 if(pages[current].id!=='queue')return;
 const w=plotWidth,h=plotHeight,dpr=Math.min(devicePixelRatio||1,2);
 if(!w||!h)return;
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const t=still?2.6:Math.max(0,(now-since)/1000),unit=Math.max(3,Math.min(w/118,h/19)),cy=h*.5;
 const rect=(x,y,width,height,color,r=2)=>{ctx.beginPath();ctx.roundRect(x,y,width,height,r);ctx.fillStyle=color;ctx.fill()};
 const tile=(x,y,col)=>rect(x-unit*.43,y-unit*.43,unit*.86,unit*.86,col,unit*.18);
 const good='#8ce0bc',hot='#ffac75',faint='#56766b';
 for(let i=-1;i<=1;i++){
 const y=cy+i*h*.32;
 ctx.beginPath();ctx.moveTo(w*.09,y);ctx.bezierCurveTo(w*.25,y,w*.28,cy,w*.4,cy);ctx.lineTo(w*.91,cy);ctx.strokeStyle=faint;ctx.lineWidth=1;ctx.stroke();
 rect(w*.055,y-unit,unit*3,unit*2,'#a1bfb4',3);rect(w*.055+unit*2.6,y-unit*.72,unit*1.1,unit*1.44,'#668a81');
 for(let j=0;j<5;j++){
 let p=(j/5+t*.62+i*.065+1)%1;
 tile(w*(.1+.30*p),y+(cy-y)*p*p*(3-2*p),'#e4f2eb')
 }}
 for(let i=0;i<4;i++){
 rect(w*.89,cy+(i-2)*unit*1.7,unit*4,unit*1.45,'#48635c');tile(w*.89+unit*3.1,cy+(i-2)*unit*1.7+unit*.73,queued?good:hot)
 }
 if(!queued){
 let n=Math.min(60,Math.floor(t*27)+6);
 for(let i=0;i<n;i++)tile(w*.85-Math.floor(i/5)*unit*1.35,cy+(i%5-2)*unit*1.32,hot);
 for(let i=0;i<8;i++)tile(w*(.4+(.45-Math.ceil(n/5)*unit*1.35/w)*((i/8+t*.66)%1)),cy,hot)
 }else{
 const step=t%1.6/1.6;
 for(let i=0;i<30;i++){
 const cx=w*.5+(i%6-2.5)*unit*1.2,py=cy+(Math.floor(i/6)-2)*unit*1.2;
 tile(cx,py,i<Math.round(step*30)?good:'#364e47');
 if(step<.82)tile(cx+w*.35*Math.min(1,step/.82),py,good)
 }
 }
 if(!still&&t<9)frame=requestAnimationFrame(drawQueue)
}
function queueStart(){since=performance.now();drawQueue(since)}
new ResizeObserver(([entry])=>{
 plotWidth=entry.contentRect.width
 plotHeight=entry.contentRect.height
 if(pages[current].id==='queue'&&!pendingDemos.has(canvas))drawQueue(performance.now())
}).observe(canvas);
function lang(tag){
 all('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===tag)));
 $('#template').textContent=tag==='node'?'image: node:20\ntest:\n  script:\n    - npm ci\n    - npm test':'image: python:3.11\ntest:\n  script:\n    - python -m unittest';
 $('#ci').classList.remove('fail');$('.cli b').textContent='통과';$('.cli strong').textContent='GitLab 반영 가능';$('#failCI').textContent='검사 실패 시연 ↗'
}
all('[data-lang]').forEach(b=>b.onclick=()=>lang(b.dataset.lang));lang('node');
// The illustrated tabs are a replay. The memory comparison always shows measured values.
const flWin=$('.flWindow'),flSwitch=$('#flSwitch'),tabTray=$('#flPages')
const tabNames=['연구 노트','개발 문서','설정','이슈 목록','테스트 기록']
const mobileLab=matchMedia('(max-width:950px)')
const usage=$('.flLoad')
for(let n=0;n<24;n++)usage.append(document.createElement('i'))
tabNames.forEach((title,i)=>{
 const tab=document.createElement('button')
 tab.textContent=title
 tab.onclick=()=>{stop('flit');flWin.classList.remove('flPlay');chooseTab(i)}
 tabTray.append(tab)
})
function chooseTab(i){
 const lazy=flSwitch.getAttribute('aria-checked')==='true'
 Array.from(tabTray.children).forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 usage.classList.toggle('deferred',lazy)
 $('#flSleep').textContent=lazy?tabNames[i]+' 로드 · 나머지는 대기':'복원한 탭을 한꺼번에 로드'
 $('#flStatus').textContent=lazy?'선택한 탭만 불러오기':'모든 탭 불러오기'
}
function setLazy(on,i=2){
 flSwitch.setAttribute('aria-checked',on)
 chooseTab(i)
}
function playFlit(){
 cancelDemo($('.flBody'))
 flWin.classList.remove('flPlay')
 stop('flit')
 setLazy(still,0)
 if(still)return
 requestAnimationFrame(()=>{
  if(pages[current].id!=='flit'||still)return
  flWin.classList.add('flPlay')
  later('flit',()=>{chooseTab(2);later('flit',()=>{
    setLazy(true)
    later('flit',()=>chooseTab(1),1400)
  },850)},1050)
 })
}
flSwitch.onclick=()=>{
 stop('flit');flWin.classList.remove('flPlay')
 setLazy(flSwitch.getAttribute('aria-checked')!=='true')
}
$('#flReplay').onclick=()=>{if(still)flSwitch.click();else playFlit()}

const labSteps=[
 ['나','문제 정의','문제와 목표, 바뀌면 안 되는 동작을 먼저 적습니다.','M4 5h16v11H9l-5 4z M8 9h8m-8 3h5'],
 ['AI','문서 인터뷰','AI가 빠진 조건을 질문하고 제 답을 docs에 정리합니다.','M5 2h9l5 5v15H5z M14 2v6h5M8 12h8m-8 4h6'],
 ['나','계획과 Eval','개발 순서와 기능별 성공 기준을 정합니다. 모호하면 다시 질문하게 합니다.','M9 6h12M9 12h12M9 18h12M2 5l2 2 3-4M2 11l2 2 3-4M2 17l2 2 3-4'],
 ['AI','구현과 재시험','기능별 하네스에서 같은 입력으로 오류를 재현하고, 고친 뒤 다시 시험합니다.','M8 3h8M10 3v7L4 20q0 1 1 1h14q1 0 1-1L14 10V3M8 14h8'],
 ['나','검토와 승인','직접 써 보고, 테스트에서 놓친 사용 조건이 없는지 살핍니다.','M5 12l5 5L21 5M21 12a9 9 0 1 1-7-9']
]
const labNodes=$('.labNodes'),diagram=$('.labFlow'),wires=$('.wires')
labSteps.forEach(([who,title,body,path],i)=>{
 const button=document.createElement('button')
 button.dataset.who=who
 button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg><b><small>'+who+'</small>'+title+'</b><span>'+body+'</span>'
 button.onclick=()=>{stop('ai');highlight(i)}
 labNodes.append(button)
})
function drawWires(){
 const r=diagram.getBoundingClientRect(),vertical=mobileLab.matches
 const pts=all('.labNodes svg').map(e=>{
  const b=e.getBoundingClientRect()
  return {x:b.left-r.left+b.width/2,y:b.top-r.top+b.height/2,r:b.width/2+3}
 })
 let html='<defs><marker id="arrowLab" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="none" stroke="#587a6d"/></marker></defs>'
 function line(d,n,loop=false){
  html+='<path data-leg="'+n+'" d="'+d+'" fill="none" stroke="'+(loop?'#a9562a':'#587a6d')+'" stroke-width="1.5" marker-end="url(#arrowLab)" '+(loop?'stroke-dasharray="4 4"':'')+'/>'
 }
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i]
  line(vertical?'M'+a.x+' '+(a.y+a.r)+'V'+(b.y-b.r):'M'+(a.x+a.r)+' '+a.y+'H'+(b.x-b.r),i)
 }
 for(const [n,label] of [[2,'기준이 모호하면'],[4,'실패하면 재시도']]){
  const a=pts[n],b=pts[n-1]
  let x,y,d
  if(vertical){
   x=r.width-11;y=(a.y+b.y)/2
   d='M'+(x-12)+' '+a.y+'Q'+x+' '+a.y+' '+x+' '+(a.y-10)+'V'+(b.y+10)+'Q'+x+' '+b.y+' '+(x-12)+' '+b.y
  }else{
   x=(a.x+b.x)/2;y=12
   d='M'+a.x+' '+(a.y-a.r)+'V'+(y+17)+'Q'+a.x+' '+y+' '+(a.x-16)+' '+y+'H'+(b.x+16)+'Q'+b.x+' '+y+' '+b.x+' '+(y+17)+'V'+(b.y-b.r)
  }
  line(d,'back'+n,true)
  const text=vertical?(n===2?'질문':'재시험'):label
  html+='<g transform="translate('+x+' '+y+')" fill="#9e471f"><rect x="'+(vertical?-11:-54)+'" y="'+(vertical?-24:-11)+'" width="'+(vertical?22:108)+'" height="'+(vertical?48:22)+'" fill="#f9f6ec"/><text font-size="13" font-weight="650" text-anchor="middle" dominant-baseline="central" '+(vertical?'writing-mode="vertical-rl"':'')+'>'+text+'</text></g>'
 }
 wires.innerHTML=html
}
new ResizeObserver(drawWires).observe(labNodes)
const activity=['문제 정의　/　설정을 바꾸다 가이드를 열면 입력값은 어떻게 될까?','인터뷰　/　저장하지 않은 값도 유지해야 하나요?','성공 기준　/　9분 입력 후 가이드를 닫아도 9분','하네스　/　9분 입력 → 가이드 열기 → 닫기','결과 검토　/　9분 유지 확인 · 로컬 환경']
function highlight(i,leg=i){
 $('#labLog').textContent=leg==='back4'?'재시험　/　입력 상태를 분리하고 같은 절차로 확인':leg==='back2'?'조건 보완　/　저장 전 입력값도 유지합니다':activity[i]
 Array.from(labNodes.children).forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
 const path=wires.querySelector('[data-leg="'+leg+'"]')
 if(!path||still)return
 const dash=path.cloneNode()
 dash.removeAttribute('data-leg');dash.removeAttribute('marker-end')
 dash.setAttribute('pathLength','1');dash.setAttribute('stroke-dasharray','.22 1')
 dash.setAttribute('stroke-width','3');dash.setAttribute('stroke','#c05324')
 wires.append(dash)
 const animation=dash.animate([{strokeDashoffset:'.22'},{strokeDashoffset:'-1'}],{duration:740})
 animation.onfinish=()=>dash.remove()
}
function playLab(){
 cancelDemo(labNodes)
 stop('ai')
 const order=[[0],[1],[2],[1,'back2'],[2],[3],[4],[3,'back4'],[4]]
 function run(k){
  highlight(...order[k]);if(k===6)$('#labLog').textContent='검토　/　기대값 9분, 실제 값 5분 → 수정 요청'
  if(k+1<order.length)later('ai',()=>run(k+1),1250)
 }
 if(still)highlight(4);else run(0)
}
let labStage=2
function trial(n){
 labStage=n
 $('.labMeter').toggleAttribute('data-fail',n===1)
 $('#labRun').textContent=['저장 전','수정 전 · 실패','수정 후 · 통과'][n]
 $('#labValue').innerHTML=['9<small>분 입력</small>','5<small>분 초기화</small>','9<small>분 유지</small>'][n]
 $('#labResult').textContent=['가이드를 열고 닫습니다.','기대값 9분과 실제 값이 달랐습니다.','같은 순서로 다시 열어 입력값을 확인했습니다.'][n]
}
let caseTimer
function testLab(){
 cancelDemo($(".labMeter"))
 clearTimeout(caseTimer)
 trial(still?2:0)
 if(!still)caseTimer=setTimeout(()=>{trial(1);caseTimer=setTimeout(()=>trial(2),2600)},1550)
}
$('#labTest').onclick=()=>still?trial(labStage===1?2:1):testLab()
$('#labReplay').onclick=()=>still?highlight((all('.labNodes button').findIndex(b=>b.getAttribute('aria-pressed')==='true')+1)%5):playLab()
setLazy(true)
trial(2)

function register(v){
 running=v;deviceState();$('#devices').classList.toggle('running',v);
 $('#state').textContent=v?'소리 모듈 실행 중':'소리 모듈 정지';
 $('#register').textContent=v?'마지막 장치 해제':'소리수집기 등록'
}
function buffer(v){
 queued=v;queueStart();
 $('#buffer').textContent=v?'Redis Queue':'직접 쓰기';
 $('#amount').textContent=v?'최대 50건씩 저장':'쓰기 요청 집중';
 $('#storage').textContent=v?'묶음 저장':'응답 지연 · 유실';
 $('#switchQueue').textContent=v?'도입 전 보기 ↶':'Redis 버퍼 적용 →'
}
function lock(v){
 locked=v;$('#dm').classList.toggle('locked',v);$('#lockDM').textContent=v?'잠금 해제':'잠금 시연';
 $('.toast').innerHTML=v?'<b>잠금 상태로 다시 열기</b><br>이전 알림 삭제 · 1.3.3':'<b>OnlyDM　·　 알림 예시</b><br>다른 프로필에 새 메시지가 왔습니다.'
}
const original=['#draft','.print > small','.print h2','.social'].map(q=>$(q).innerHTML)
function era(i){
 $('#content').classList.toggle('now',!!i);
 all('[data-era]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 const text=i?['<small>12월 22일　 /　 실행 기록</small><h2>AI 데일리 브리핑</h2>GunEx 원문 확인 · 직접 사용한 것처럼 쓰지 않기','Threads · LinkedIn　 /　 각색 예시','한글이 없는 PC에서 HWPX 양식을 수정하려면?','<b>완료 기준</b><p>예약 실행만으로 완료 처리하지 않고 공개된 글을 확인합니다.</p><small>자기 반응 제외 · 외부 반응 비교</small>']:original;
 ['#draft','.print > small','.print h2','.social'].forEach((q,j)=>$(q).innerHTML=text[j])
}
const jobs=new Map();
function stop(id){clearTimeout(jobs.get(id))}
function later(id,fn,t){stop(id);jobs.set(id,setTimeout(()=>{if(!still&&pages[current].id===id)fn()},t))}
bind('#register',()=>{stop('devices');register(!running)});
bind('#switchQueue',()=>{stop('queue');buffer(!queued)});
bind('#lockDM',()=>{stop('dm');lock(!locked)});
all('[data-era]').forEach((b,i)=>b.onclick=()=>{stop('content');cancelDemo($('.print'));cancelDemo($('.social'));era(i)});
bind('#failCI',()=>{const v=$('#ci').classList.toggle('fail');$('.cli b').textContent=v?'실패':'통과';$('.cli strong').textContent=v?'반영 중단':'GitLab Runner 반영 가능';$('#failCI').textContent=v?'통과 조건 시연 ↗':'실패 조건 시연 ↗'})
let successful=true
function retry(hasSuccess){
 successful=hasSuccess
 $('.ledger').classList.toggle('manual',!successful)
 $('#retryFirst').textContent=successful?'성공':'응답 끊김'
 $('#retryNext').textContent=successful?'중복 오류':'성공 이력 없음'
 $('#retryResult').textContent=successful?'재전송 제외':'수동 재전송 대상'
}
bind('#retry',()=>{stop('central');retry(!successful)})
function ciRoute(model){
 $('#ci').classList.toggle('usesModel',model)
 all('[data-route]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.route==='model')===model))
 $('#routeCaption').textContent=model?'환경이 모호할 때　→　Ollama 판별 예시':'요구사항에 버전 명시　→　규칙 적용 예시'
}
all('[data-route]').forEach(b=>b.onclick=()=>{stop('ci');ciRoute(b.dataset.route==='model')})
function replay(id){for(const a of $(id).getAnimations({subtree:true}))if(a.animationName){a.cancel();a.play()}}
function pinDemo(){
 const b=$('.pin b');
 stop('map');
 if(still){b.textContent='저장 요청 2건 → 장소 1개 · 예시';return}
 b.textContent='같은 장소에 저장 요청 2건 · 예시';
 later('map',()=>{b.textContent='장소 ID 일치 · DB 잠금';later('map',()=>b.textContent='저장 요청 2건 → 장소 1개 · 예시',1050)},770)
}
bind('#repin',()=>{replay('#map');pinDemo()});bind('#playTalk',()=>{for(const bubble of all('.talk p'))for(const a of bubble.getAnimations()) {a.cancel();a.play()}});
const records=[
[496,50,43966,21459,0],[388,47.1,43966,21459,0],[null,null,43966,21459,0],[246,43.7,43966,21459,0],[160,32.1,43966,21459,0],[null,null,43966,21459,1],[91,42.8,43966,21459,0],[100,42.3,43966,21459,0],[135,49.3,43966,21459,0],[260,50.9,43966,21459,0],[422,49.3,43966,21459,1],[591,49.3,43966,21459,0]];
function sheetFrame(stage){
 const w=$('.workbook');w.dataset.frame=stage;
 $('.sheet tbody').innerHTML=records.filter(row=>stage!==2||!row.includes(null)).slice(0,6).map((row,n)=>'<tr class="'+(row.includes(null)?'missing':'')+'"><th>'+(n+2)+'</th>'+row.map(v=>v===null?'<td aria-label="관측 없음"></td>':'<td>'+v+'</td>').join('')+'</tr>').join('');
 $('#macroState').textContent=['결합 데이터 예시','빈칸이 있는 행 확인','결측 행 정리 완료'][stage];
 $('#macro').textContent=['매크로 실행 ▷','행 정리 실행 ▷','처음으로 ↶'][stage]
}
const planSheet=()=>{
 stop('channel');sheetFrame(still?2:0);
 if(!still)later('channel',()=>{sheetFrame(1);later('channel',()=>sheetFrame(2),2050)},innerWidth>950?3400:900)
};
bind('#macro',()=>{stop('channel');sheetFrame((Number($('.workbook').dataset.frame)+1)%3)});
sheetFrame(0);

function enter(id){
 for(const el of pendingDemos.keys())cancelDemo(el)
 for(const key of jobs.keys())stop(key)
 if(id==='channel'){
   sheetFrame(0)
   showDemo('.workbook',planSheet)
   showDemo('.talk',()=>{})
 }
 if(id==='map')pinDemo()
 if(id==='devices'){
   off=false;register(still)
   showDemo('.schematic',()=>later(id,()=>{register(true);later(id,()=>{off=true;deviceState()},3100)},1100))
 }
 if(id==='flit')showDemo('.flBody',playFlit)
 clearTimeout(caseTimer)
 if(id==='ai'){
   showDemo('.labNodes',playLab)
   showDemo('.labMeter',testLab)
 }
 if(id==='queue')showDemo('#queuePlot',()=>{buffer(still);later(id,()=>buffer(true),2900)})
 if(id==='dm'){
   lock(false)
   showDemo(".cpuCompare",()=>{})
   showDemo('#dm .desktop',()=>later(id,()=>lock(true),6100))
 }
 if(id==='content'){
   era(0)
   showDemo('#content .print',()=>later(id,()=>era(1),4800))
   showDemo('#content .social',()=>{})
 }
 if(id==='central'){
   retry(true)
   showDemo('.ledger',()=>later('central',()=>retry(false),4300))
 }
 if(id==='ci'){
   ciRoute(false)
   showDemo('.ciFork',()=>later('ci',()=>ciRoute(true),4100))
   showDemo('.cli',()=>{})
 }
 if(id==='voice'){
   $('.audio strong').textContent=still?'온디바이스 탐지':'통화 연결 중'
   showDemo('.call',()=>later(id,()=>{$('.audio strong').textContent='온디바이스 탐지'},1300))
 }
}
return enter
};
const enter=setup();
const model=$('.model'), farmSVG=model.querySelector('svg'), field=$('#field'), devices=$('#devices')
const navigation=all('header nav a'), groups=[-1,0,0,0,0,0,0,1,1,1,1,1,2,1,3,4]
const counter=$('output'), previousButton=$('#prev'), nextButton=$('#next')
let hashTimer, tops, lastProgress, lastMotion, framePending=false
function invalidatePositions(){tops=null;scheduleUpdate()}
function scheduleUpdate(){
 if(framePending)return
 framePending=true
 requestAnimationFrame(()=>{framePending=false;update()})
}
function update(){
 const y=scrollY,height=innerHeight
 // Layout can change after fonts, a resize, or a demo changing its content.
 tops??=pages.map(page=>page.getBoundingClientRect().top+y)
 const i=Math.max(0,tops.findLastIndex(top=>top<=y+height*.45))
 const changed=i!==current||!pages[i].classList.contains('active')
 if(changed){
  pages[current].classList.remove('active')
  current=i
  pages[i].classList.add('active')
  enter(pages[i].id)
  clearTimeout(hashTimer)
  hashTimer=setTimeout(()=>{
   const hash='#'+pages[current].id
   if(location.hash!==hash&&document.readyState==='complete')history.replaceState(null,'',hash)
  },240)
  navigation.forEach((a,n)=>{
   if(n===groups[i])a.setAttribute('aria-current','location')
   else a.removeAttribute('aria-current')
  })
  document.body.classList.toggle('night',pages[i].classList.contains('dark'))
  counter.textContent=String(i+1).padStart(2,'0')+' / '+pages.length
  previousButton.disabled=!i
  nextButton.disabled=i===pages.length-1
 }
 const animateFarm=!still&&i===1
 if(lastMotion!==animateFarm){
  lastMotion=animateFarm
  if(animateFarm)farmSVG.unpauseAnimations()
  else farmSVG.pauseAnimations()
 }
 if(i>2)return
 const progress=still||innerWidth<=950?0:Math.min(1,Math.max(0,(y-tops[1])/height))
 if(progress===lastProgress)return
 lastProgress=progress
 model.style.setProperty('--zoom',1+progress*1.28)
 field.style.setProperty('--shift',progress)
 devices.style.setProperty('--away',1-progress)
}
const geometry=new ResizeObserver(invalidatePositions)
for(const page of pages)geometry.observe(page,{box:'border-box'})
const reduce=matchMedia('(prefers-reduced-motion:reduce)');motion(reduce.matches);reduce.onchange=()=>motion(reduce.matches);
$('#pause').onclick=()=>motion(!still);window.addEventListener('scroll',scheduleUpdate,{passive:true});window.addEventListener('resize',invalidatePositions);
for(const d of all('dialog')){d.querySelector('button').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}}
for(const [i,s] of all('.lines span').entries()){
 const waves=Array.from({length:60},()=>'l3 0 2 -9 2 19 2 -10 1 0').join('');
 s.insertAdjacentHTML('beforeend','<svg viewBox="0 0 600 60" preserveAspectRatio="none"><rect x="130" width="340" height="60"/>'+(i?'<path d="M0 30 '+waves+'"/>':'<path d="M0 30 H130 M470 30 H600"/><path d="M130 30 H470"/>')+'</svg>')
}
const pcb=document.createElement('div');pcb.className='pcb';$('.schematic').prepend(pcb);pcb.append($('.schematic img'))

let anim=0,program=false,blockedUntil=0
let lastWheel=-Infinity,wheelDelta=0,wheelConsumed=false
function go(n){
 if(program||performance.now()<blockedUntil)return
 if(current===0&&window.turnPage?.(n))return
 const index=Math.max(0,Math.min(pages.length-1,current+n))
 if(index===current)return
 blockedUntil=performance.now()+800
 const top=scrollY+pages[index].getBoundingClientRect().top;
 if(still||innerWidth<=950||innerHeight<=650){pages[index].scrollIntoView();return}
 cancelAnimationFrame(anim);program=true;
 const start=performance.now(),y=scrollY;
 document.documentElement.classList.add('travel');
 function step(time){
 const u=Math.min(1,Math.max(0,(time-start)/520)),s=u*u*(3-2*u);
 scrollTo({top:y+(top-y)*s,behavior:'instant'});
 if(u<1)anim=requestAnimationFrame(step);
 else finish()
 }
 anim=requestAnimationFrame(step)
}
function finish(){cancelAnimationFrame(anim);program=false;document.documentElement.classList.remove('travel')}
document.addEventListener('click',e=>{if(program&&e.target.closest('a,header,dialog'))finish()},true);
addEventListener('touchstart',finish,{passive:true});addEventListener('resize',finish);
$('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);
window.addEventListener('keydown',e=>{if($('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey||pages[current].offsetHeight>innerHeight+2)return;const n=({ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1})[e.key];if(n){e.preventDefault();if(!e.repeat)go(n)}})
window.addEventListener('wheel',e=>{
 if(innerWidth<=950||innerHeight<=650||e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||$('dialog[open]')||pages[current].offsetHeight>innerHeight+2)return;
 e.preventDefault()
 const now=performance.now()
 // One step per wheel burst. Consume its inertial tail without queuing another step.
 if(now-lastWheel>230){wheelConsumed=false;wheelDelta=0}
 lastWheel=now
 if(wheelConsumed)return
 if(program||now<blockedUntil){wheelConsumed=true;return}
 if(wheelDelta*e.deltaY<0)wheelDelta=0
 wheelDelta+=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1)
 if(Math.abs(wheelDelta)>=40){
  wheelConsumed=true
  go(Math.sign(wheelDelta))
 }
},{passive:false});


;(function(){
const thumbs=Array.from({length:16},(_,i)=>'/unfold/thumb'+i+'.webp'), menu=$('#menu'), index=$('#index')
const titles=['황규범 · thisNorm','스마트 돈사 엣지 서버','장치별 모듈과 DB','클라우드 연동과 장애 대응','신사옥 출입 시스템','ETRI · 객체 추적','ETRI · 이벤트 저장','OnlyDM','DeepVoice Shield','Content Agent','폐쇄망 AutoCI','Flit Browser','AI 활용과 검증','PinMate','학과 챗봇과 데이터 분석','연락처와 이력서']
const short=['황규범 · 일상의 자동화','인포벨리 · 엣지 서버','필요한 장치만 켜기','현장 저장과 클라우드','통과 당시의 출입 기록','ETRI · 겹친 사람 추적','ETRI · 몰리는 기록 처리','OnlyDM · 사용자 피드백','딥보이스 · VoIP 전환','Content Agent · 발행','AutoCI · 모델의 역할','Flit · 브라우저 실험','AI 활용과 검증','PinMate · 동시 저장','챗봇과 데이터 분석','연락처와 이력서']
const decisions=["반복을 줄일 도구를 찾고, 없으면 직접 만듭니다.", "스마트 돈사 6곳에서 엣지 서버를 시범 운영하고 있습니다.", "첫 장치를 등록하면 모듈을 켜고, 마지막 장치를 해제하면 끕니다.", "현장 데이터를 서비스에 연결하려고 화면과 API를 함께 제안했습니다.", "입구를 출구로 바꾸자 이전 출근 기록까지 바뀌었습니다.", "두 사람이 완전히 겹쳤다가 갈라지면 번호가 뒤바뀌었습니다.", "Redis 도입 후 같은 조건에서 서버 종료가 재발하지 않았습니다.", "사용자들의 PC에서 제게 보이지 않던 문제가 드러났습니다.", "프로젝트 중단을 고민하던 팀에 자체 VoIP 앱을 제안했습니다.", "직접 개발한 SNS 발행 도구를 Codex 예약 작업으로 바꿨습니다.", "실행 환경이 모호한 경우에만 모델에 판단을 맡겼습니다.", "비교 조건을 맞춘 뒤 메모리를 다시 측정했습니다.", "테스트가 사용자의 행동을 제대로 재현했는지 확인합니다.", "같은 식당을 동시에 저장해도 한 번만 등록되도록 했습니다.", "다음 학생회까지 이어 쓴 학과 챗봇을 만들었습니다.", "황규범 · 백엔드 개발자"]
const summary=document.createElement('p');summary.className='menuSummary';$('#menutitle').after(summary)
function describe(i){summary.textContent=decisions[i]}

const periods={
 field:'2026.06 – 현재', devices:'2026.06 – 현재', central:'중앙 매니저 2026.09 – 현재',
 gate:'2026.10 – 2026.12', research:'2026.01 – 2026.02', queue:'2026.01 – 2026.02',
 dm:'2026.08 – 현재', voice:'본 개발 2024.12 – 2025.06  ·  후속 개선 2025.09 – 2025.11',
 content:'개발 2026.04  ·  사용 2026.05', ci:'2026.05', flit:'2026.11',
 map:'2026.10 – 2026.11', channel:'2024 – 2025'
}
const nav=$('#menu nav')
for(const [i,page] of pages.entries()){
 const a=document.createElement('a')
 a.href='#'+page.id;a.dataset.page=i
 a.innerHTML='<img alt="" decoding="async" fetchpriority="low" width="720" height="450"><span>'+String(i+1).padStart(2,'0')+'</span><strong>'+short[i]+'</strong>'
 a.setAttribute("aria-label",titles[i]+" · "+decisions[i])
 const period=periods[page.id]
 if(period){
   const years=[...new Set(period.match(/20[0-9]{2}/g))].join('–')
   const year=document.createElement('span')
   year.className='menuYear';year.textContent=years
   a.append(year)
   a.setAttribute('aria-label',titles[i]+' · '+period+' · '+decisions[i])
   const label=page.querySelector('.label')
   if(label){
     const name=document.createElement('span'),date=document.createElement('span')
     name.className='projectName';name.append(...label.childNodes)
     date.className='period';date.textContent=period.replaceAll(' – ',' – ')
     label.classList.add('datedLabel');label.append(name,date)
   }
 }
 a.onfocus=a.onpointerenter=()=>describe(i)
 a.onclick=()=>menu.close()
 nav.append(a)
}
function peek(i){
 $('#menutitle').textContent='작업 목차';describe(i)
 requestAnimationFrame(()=>nav.children[i].scrollIntoView({block:'nearest',behavior:'instant'}))
}
index.setAttribute('aria-haspopup','dialog')
index.addEventListener('click',()=>{
 if(!nav.querySelector('img[src]'))nav.querySelectorAll('img').forEach((image,i)=>image.src=thumbs[i])
 menu.showModal();menu.scrollTop=0;peek(current);menu.querySelectorAll('nav a').forEach(a=>{if(+a.dataset.page===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})})
const drawings={
 dm:'M4 6H34V26H20L12 33V26H4Z M10 13H28M10 19H22',
 channel:'M4 12L19 5L34 12L19 19Z M9 15V25Q19 32 29 25V15M34 12V26',
 central:'M4 5H34V15H4ZM4 21H34V31H4ZM9 10H11M9 26H11M20 10H29M20 26H29',
 content:'M7 4H23L31 12V33H7ZM23 4V12H31M12 18H26M12 24H23',
 flit:'M3 6H35V31H3ZM3 12H35M12 12V31M6 17H9M6 22H9M6 27H9',
 map:'M19 34Q6 20 6 15A13 13 0 0 1 32 15Q32 20 19 34ZM24 15A5 5 0 1 1 14 15A5 5 0 1 1 24 15',
 devices:'M6 9h10v7H6zM6 24h10v7H6zM25 14h9v12h-9zM16 12h4v7h5M16 27h4v-6h5',
 gate:'M9 34V5h20v29M3 34h32M17 17h15m-5-5 5 5-5 5M15 22h1',
 research:'M3 14V5h9M26 5h9v9M3 24v9h9m14 0h9v-9M22 18a7 7 0 1 1-14 0 7 7 0 1 1 14 0M30 18a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
 queue:'M4 10h4m3 0h4m3 0h4m3 0h4m-25 9h4m3 0h4m3 0h4m-18 9h4m3 0h4M25 19h9m-4-4 4 4-4 4',
 voice:'M2 19h4l3-8 4 17 5-24 5 30 4-21 4 6h5',
 ci:'M11 10l-8 9 8 9M27 10l8 9-8 9M22 6l-6 26',
 ai:'M30 12a14 14 0 1 0 1 13M31 5v8h-8M12 19l5 5 9-10'
}
function emblem(id){
 return '<svg class="mark" viewBox="0 0 38 38" aria-hidden="true"><path pathLength="1" d="'+drawings[id]+'"/></svg>'
}
for(const id of Object.keys(drawings)){
 const label=$('#'+id+' .label')||$('#'+id+' .camphead b')
 if(label)(label.querySelector(':scope > .projectName')||label).insertAdjacentHTML('afterbegin',emblem(id))
}
for(const a of all('.closing a').slice(1))a.insertAdjacentHTML('afterbegin',emblem(a.hash.slice(1)))
const trace=(selector,d)=>$(selector).insertAdjacentHTML('beforeend','<svg aria-hidden="true" class="noteInk" viewBox="0 0 120 48" preserveAspectRatio="none"><path pathLength="1" d="'+d+'"/></svg>')
function markText(root,phrase){
 const walker=document.createTreeWalker($(root),NodeFilter.SHOW_TEXT)
 while(walker.nextNode()){const t=walker.currentNode,k=t.nodeValue.indexOf(phrase);if(k<0)continue
 const r=document.createRange();r.setStart(t,k);r.setEnd(t,k+phrase.length);const em=document.createElement('em');em.className="picked";r.surroundContents(em);trace(root+" .picked","M108 10C89 -1 22 0 7 15S24 48 76 43S129 13 92 8C74 5 53 6 44 8");break}
}
markText('#central>small','30분 안에')
markText('#dm .message','40개')

markText('#voice .notes article','VoIP')
markText('#channel .student article','다음 학생회')
markText('#map .paper','동시에')
markText('#content .notes article:last-child','Codex')



document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const dest=pages.findIndex(v=>v.id===a.hash.slice(1));if(dest<0||Math.abs(dest-current)<=1)return;e.preventDefault();finish();pages[dest].scrollIntoView({behavior:"instant"});pages[dest].tabIndex=-1;pages[dest].focus({preventScroll:true});update()})
})()

window.posters=[1,2].map(i=>[1440,390].map(w=>'/unfold/f'+w+'-'+i+'.webp'))
;(()=>{
const home=$('#home'),keys=all('.steps button')
let t=.35,p=0,stage=0,prev=0,raf=0,start=0,from=0,target=0,span=0
const phrases=["반복되는 일을 자동화하는 백엔드 개발자입니다.<br><strong>‘이걸 꼭 이렇게 해야 할까?’</strong><span>같은 일을 거듭할 때면 먼저 도구를 찾습니다. 마땅한 게 없으면 직접 만듭니다.</span>", "새 기술을 만나면 제가 매일 겪는 불편에 먼저 써 봅니다.<span>직접 써 보고 주변 사람들에게도 건네면, 제 환경에서는 보이지 않던 문제가 드러납니다.</span>", "더 나은 방법이 생기면 직접 만든 도구도 바꿉니다.<span>계속 손봐야 하는 코드까지 줄어야 제 일이 줄어드니까요.</span>"]
function play(time){
 raf=0
 if(!engine||document.hidden||!home.classList.contains('active')||$('#menu').open)return
 if(still){p=target;engine.draw(t,p);return}
 if(time-prev>31){
 t+=Math.min(130,time-prev)/3880;prev=time
 let k=Math.min(1,Math.max(0,(time-start)/(span||1)))
 p=from+(target-from)*k*k*(3-2*k);engine.draw(t,p)
 }
 raf=requestAnimationFrame(play)
}
let engine,attempted=false,queued=false,dirty=true
const canvas=$('#works'),fallback=$('#stillFrame')
function visible(){return !document.hidden&&home.classList.contains('active')&&!$('#menu').open}
function sync(){
 if(!visible())return
 if(!engine){
  if(attempted||queued||still)return
  queued=true
  // Let the poster paint and the browser resolve incoming fragment links first.
  requestAnimationFrame(()=>setTimeout(async()=>{
   queued=false
   if(!visible()||still)return
   attempted=true
   try{
    const {createFactory}=await import('./factory')
    if(!home.isConnected)return
    engine=createFactory(canvas)
   }catch(error){console.warn('3D scene unavailable',error)}
   if(engine){
    p=from=target;span=0
    sync()
   }
  },0))
  return
 }
 if(dirty){
  engine.resize()
  engine.draw(t,p)
  dirty=false
  fallback.hidden=true
 }
 if(!raf){prev=performance.now();raf=requestAnimationFrame(play)}
}
window.posters.unshift([fallback.querySelector('img').src,fallback.querySelector('source').srcset])
canvas.addEventListener('webglcontextlost',()=>{
 engine=null
 canvas.hidden=true
 fallback.hidden=false
 select(stage)
})
function select(i){
 if(i<0||i>2)return false
 const changing=stage!==i
 stage=i;from=p;target=[0,.66,1][i];span=1190+1450*Math.abs(target-p);start=performance.now()
 if(changing)blockedUntil=start+(still||!engine?650:span)
 keys.forEach((k,n)=>k.setAttribute('aria-pressed',n===i));home.dataset.phase=i;$('#line').innerHTML=phrases[i]
 if(!engine&&window.posters){$('#stillFrame source').srcset=window.posters[i][1];$('#stillFrame img').src=window.posters[i][0]}
 sync();return true
}
window.turnPage=n=>performance.now()<blockedUntil||select(stage+n)
keys.forEach((k,i)=>k.onclick=()=>select(i))
let touch,ty,grab=false
home.addEventListener('touchstart',e=>{touch=e.touches[0].clientX;ty=e.touches[0].clientY;grab=false},{passive:true})
home.addEventListener('touchmove',e=>{
 if(e.touches.length!==1||scrollY>2||still)return
 const delta=ty-e.touches[0].clientY
 if(Math.abs(delta)<6||Math.abs(touch-e.touches[0].clientX)>Math.abs(delta))return
 if(performance.now()<blockedUntil||(delta>0&&stage<2)||(delta<0&&stage>0)){if(e.cancelable){e.preventDefault();grab=true}}
},{passive:false})
home.addEventListener('touchend',e=>{const d=touch-e.changedTouches[0].clientX;const dy=ty-e.changedTouches[0].clientY;if(grab&&Math.abs(dy)>32)window.turnPage(Math.sign(dy));else if(Math.abs(d)>54&&Math.abs(d)>Math.abs(dy))window.turnPage(Math.sign(d))},{passive:true})
function resize(){dirty=true;sync()}
new ResizeObserver(resize).observe($('#works'))
for(const el of [home,document.body,$('#menu')])new MutationObserver(sync).observe(el,{attributes:true,attributeFilter:['class','open']})
document.addEventListener('visibilitychange',sync)

resize();select(0)
})()

const initialScene=pages.find(page=>'#'+page.id===location.hash)
if(initialScene&&initialScene!==pages[0]){
 // Jump directly to the selected chapter after the scene markup has settled.
 const align=()=>initialScene.scrollIntoView({behavior:'instant',block:'start'})
 align()
 // Late font swaps can change the height of preceding scenes.
 const settled=async()=>{
  await document.fonts.ready
  if(location.hash==='#'+initialScene.id && Math.abs(initialScene.getBoundingClientRect().top)<innerHeight/3)align()
 }
 if(document.readyState==='complete')settled()
 else window.addEventListener('load',settled,{once:true})
}
}
