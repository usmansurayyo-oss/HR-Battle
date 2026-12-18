(function(){
const P=document.body.dataset, D=window.DATA[P.topic], T=P.type;
const fmt=(x,d)=>isFinite(x)?Number(x).toLocaleString('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
document.documentElement.style.setProperty('--c','#'+D.color);document.documentElement.style.setProperty('--l','#'+D.light);
const KIND={listen:'Слушать',lab:'Лаборатория',test:'Задание',hub:'Материалы темы'};
document.title=KIND[T]+' · '+P.topic+' · '+D.title;
document.getElementById('top').innerHTML='<div class="in"><div class="eyebrow">Блок '+D.block+' · Тема '+P.topic+'</div><h1>'+D.title+'</h1><span class="kind">'+KIND[T]+'</span></div>';
const M=document.getElementById('main');
function nInv(p){if(p<=0||p>=1)return NaN;const a=[-39.6968302866538,220.946098424521,-275.928510446969,138.357751867269,-30.6647980661472,2.50662827745924],b=[-54.4760987982241,161.585836858041,-155.698979859887,66.8013118877197,-13.2806815528857],c=[-.00778489400243029,-.322396458041136,-2.40075827716184,-2.54973253934373,4.37466414146497,2.93816398269878],d=[.00778469570904146,.32246712907004,2.445134137143,3.75440866190742];const pl=.02425;let q,r;if(p<pl){q=Math.sqrt(-2*Math.log(p));return(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1)}if(p<=1-pl){q=p-.5;r=q*q;return(((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1)}q=Math.sqrt(-2*Math.log(1-p));return-(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1)}
if(T==='listen'){
  const txt=D.idea+' '+D.concl.join(' ');
  M.innerHTML='<div class="card"><h2>Ключевая идея</h2><div class="idea">'+D.idea+'</div></div>'+
   '<div class="card"><h2>Главное в теме</h2><ul class="points">'+D.concl.map(x=>'<li>'+x+'</li>').join('')+'</ul>'+
   '<div class="btns"><button id="play">▶ Слушать</button><button class="alt" id="pause" disabled>Пауза</button><button class="alt" id="stop" disabled>Стоп</button></div>'+
   '<p class="note" id="vn">Текст читает голосовой помощник вашего телефона (≈1–2 мин).</p></div>';
  const S=window.speechSynthesis;let voice=null;
  function pick(){const v=S?S.getVoices():[];voice=v.find(x=>/^ru/i.test(x.lang))||null;if(S&&v.length&&!voice)document.getElementById('vn').textContent='На устройстве нет русского голоса — прочитайте текст выше или установите русский голос в настройках.'}
  if(!S){document.getElementById('play').disabled=true;document.getElementById('vn').textContent='Браузер не поддерживает озвучивание — прочитайте текст выше.'}
  else{pick();S.onvoiceschanged=pick}
  const bp=document.getElementById('play'),bz=document.getElementById('pause'),bs=document.getElementById('stop');
  bp.onclick=()=>{if(S.paused){S.resume();return}S.cancel();const parts=txt.match(/[^.!?]+[.!?]+/g)||[txt];parts.forEach((p,i)=>{const u=new SpeechSynthesisUtterance(p.trim());u.lang='ru-RU';if(voice)u.voice=voice;u.rate=.95;if(i===parts.length-1)u.onend=()=>{bz.disabled=bs.disabled=true};S.speak(u)});bz.disabled=bs.disabled=false};
  bz.onclick=()=>{S.paused?S.resume():S.pause()};bs.onclick=()=>{S.cancel();bz.disabled=bs.disabled=true};
}
if(T==='lab'){
  M.innerHTML='<p class="note">Измените исходные данные — результат пересчитывается сразу. Значения по умолчанию взяты из расчётного практикума темы.</p>'+
  D.labs.map((L,k)=>'<div class="card"><h2>'+L.t+'</h2><div class="grid">'+L.in.map(f=>'<div><label for="i'+k+f.id+'">'+f.l+'</label><input type="number" step="any" inputmode="decimal" id="i'+k+f.id+'" data-k="'+k+'" data-id="'+f.id+'" value="'+f.v+'"></div>').join('')+'</div><div class="res" id="r'+k+'"></div></div>').join('');
  function calc(k){const L=D.labs[k],v={};L.in.forEach(f=>{v[f.id]=parseFloat(String(document.getElementById('i'+k+f.id).value).replace(',','.'))});
    const names=Object.keys(v);document.getElementById('r'+k).innerHTML=L.out.map(o=>{let x;try{x=Function('nInv',...names,'return '+o.e)(nInv,...names.map(n=>v[n]))}catch(e){x=NaN}return'<div class="row"><span>'+o.l+'</span><b>'+fmt(x,o.d)+(o.u?' '+o.u:'')+'</b></div>'}).join('')}
  D.labs.forEach((L,k)=>calc(k));M.addEventListener('input',e=>{if(e.target.dataset.k!==undefined)calc(+e.target.dataset.k)});
}
if(T==='test'){
  const L='абвг';
  M.innerHTML='<p class="note">Выберите один ответ в каждом вопросе и нажмите «Проверить».</p>'+D.tests.map((q,i)=>'<div class="card"><p class="q">'+(i+1)+'. '+q.q+'</p>'+q.o.map((o,j)=>'<label class="opt" id="o'+i+'_'+j+'"><input type="radio" name="q'+i+'" value="'+j+'"><span>'+L[j]+') '+o+'</span></label>').join('')+'</div>').join('')+
  '<div class="card"><div class="btns"><button id="chk">Проверить</button><button class="alt" id="rst">Пройти заново</button></div><p class="score" id="sc"></p></div>';
  document.getElementById('chk').onclick=()=>{let ok=0;D.tests.forEach((q,i)=>{const s=document.querySelector('input[name=q'+i+']:checked');q.o.forEach((o,j)=>{const e=document.getElementById('o'+i+'_'+j);e.classList.remove('ok','bad');if(j===q.a)e.classList.add('ok');else if(s&&+s.value===j)e.classList.add('bad')});if(s&&+s.value===q.a)ok++});
    document.getElementById('sc').textContent='Результат: '+ok+' из '+D.tests.length+(ok===D.tests.length?' — отлично!':ok>=3?' — хорошо, повторите отмеченные вопросы.':' — перечитайте тему и попробуйте ещё раз.')};
  document.getElementById('rst').onclick=()=>{document.querySelectorAll('.opt').forEach(e=>e.classList.remove('ok','bad'));document.querySelectorAll('input[type=radio]').forEach(e=>e.checked=false);document.getElementById('sc').textContent='';window.scrollTo(0,0)};
}
if(T==='hub'){
  const t=[['listen','Слушать','Ключевая идея и главное в теме — голосом'],['lab','Лаборатория','Интерактивные расчёты по формулам темы'],['test','Задание','Тест из пяти вопросов с проверкой']];
  M.innerHTML='<div class="tiles">'+t.map(x=>'<a class="tile" href="'+x[0]+'/"><div class="card"><h3>'+x[1]+'</h3><div class="note">'+x[2]+'</div></div></a>').join('')+'</div>';
}
document.getElementById('foot').innerHTML='<a href="'+(T==='hub'?'../':'../../')+'">Все темы</a> · '+window.BOOK;
})();
