(function(){
'use strict';
var DD=window.DD,T=DD.texts,BY={};T.forEach(function(t,i){t.i=i;BY[t.id]=t});
function meta(n){var m=document.querySelector('meta[name="'+n+'"]');return m?m.content:''}
var BASE=meta('app-base')||'./';
var root=document.getElementById('root'),cur=null,au=null,plays=0;
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function url(id){return BASE+(id?id+'/':'')}
function mc(m){return DD.mods[m]}
/* ---------- каркас ---------- */
function shell(){
 var side='<a class="home" href="'+url('')+'" data-go="">☰ Каталог усіх текстів</a>';
 [1,2,3,4,5,6,7,8].forEach(function(m){var M=mc(m);
  side+='<details data-m="'+m+'" style="--mc:'+M.c+'"><summary style="background:'+M.c+'">Module '+m+' · '+E(M.name)+'</summary>';
  T.filter(function(t){return t.m===m}).forEach(function(t){side+='<a href="'+url(t.id)+'" data-go="'+t.id+'" data-id="'+t.id+'"><b style="color:'+M.c+'">'+t.id+'</b><span>'+E(t.title)+'</span></a>'});
  side+='</details>'});
 root.innerHTML='<header class="top"><button class="burger" id="bg" aria-label="Меню">☰</button><a class="brand" href="'+url('')+'" data-go=""><span class="ico">🎧</span><span><b>Від вправи до спілкування</b><small>Full Blast Plus for Ukraine 8 · Інтерактивне аудіювання</small></span></a><div class="end">Дідух Л. М.<br>Брусилів · 2026</div></header>'+
 '<div class="wrap"><aside class="side" id="side" aria-label="Усі тексти">'+side+'</aside><main id="view"></main></div><div class="scrim" id="scrim"></div>';
 document.getElementById('bg').onclick=function(){document.body.classList.toggle('nav-open')};
 document.getElementById('scrim').onclick=function(){document.body.classList.remove('nav-open')};
 root.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-go]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();go(a.getAttribute('data-go'),true)});
}
function markSide(id){
 var as=document.querySelectorAll('#side a[data-id]');for(var i=0;i<as.length;i++){var a=as[i],on=a.getAttribute('data-id')===id;a.classList.toggle('cur',on);if(on){a.setAttribute('aria-current','page');a.parentNode.open=true;a.style.background=mc(BY[id].m).s}else{a.removeAttribute('aria-current');a.style.background=''}}
 if(id){var c=document.querySelector('#side a.cur');if(c&&c.scrollIntoView&&window.innerWidth>=1024)c.scrollIntoView({block:'nearest'})}
}
/* ---------- навігація ---------- */
function go(id,push){
 if(id&&!BY[id])id='';
 document.body.classList.remove('nav-open');
 var v=document.getElementById('view');v.classList.add('out');
 setTimeout(function(){
  stopAudio();cur=id||null;if(id)renderText(BY[id]);else renderHome();
  markSide(id);v.classList.remove('out');
  document.title=(id?'Listening '+id+' · '+BY[id].title+' · ':'')+'Від вправи до спілкування · Аудіювання';
  window.scrollTo(0,0);
  if(push){try{history.pushState({id:id||''},'',url(id))}catch(e){}}
 },push===null?0:170);
}
window.addEventListener('popstate',function(e){var id=(e.state&&e.state.id)||idFromPath();go(id,false)});
function idFromPath(){var m=location.pathname.match(/\/([1-8][a-e])\/?(?:index\.html)?$/);return m&&BY[m[1]]?m[1]:''}
/* ---------- головна ---------- */
function renderHome(){
 var h='<div class="in"><div class="hero0"><div class="big">🎧📚🎶</div><h1>Інтерактивне аудіювання</h1><p>«Від вправи до спілкування» · Full Blast Plus for Ukraine 8</p><p>Обери текст, послухай запис і виконай завдання</p></div><div class="tiles">';
 [1,2,3,4,5,6,7,8].forEach(function(m){var M=mc(m);
  h+='<section class="tile" style="--mc:'+M.c+'"><div class="mh" style="background:linear-gradient(135deg,'+M.c+','+M.d+')"><div><span>Module '+m+'</span><b>'+E(M.name)+'</b></div><i>'+M.emo+'</i></div><div class="ls">';
  T.filter(function(t){return t.m===m}).forEach(function(t){h+='<a href="'+url(t.id)+'" data-go="'+t.id+'"><em>'+t.emo[0]+'</em><b>'+t.id+'</b><span>'+E(t.title)+'</span></a>'});
  h+='</div></section>'});
 h+='</div><footer>Дідух Л. М. · Брусилів · 2026</footer></div>';
 document.getElementById('view').innerHTML=h;document.getElementById('view').removeAttribute('style');
}
/* ---------- текст ---------- */
function taskHtml(ti,t,base){
 var h='<div class="card"><h3><span class="tn">'+(ti+1)+'</span>'+E(t.title||'Task '+String.fromCharCode(65+ti))+'</h3><p class="uk">'+E(t.uk||'')+'</p>';
 if(t.type==='tf'||t.type==='mcq'){t.items.forEach(function(it,ii){
  h+='<div class="q" id="q'+ti+'_'+ii+'"><div class="qt"><span class="n">'+(base+ii+1)+'.</span>'+E(it.q)+'</div>';
  var opts=t.type==='tf'?['True','False']:it.opts,vals=t.type==='tf'?[1,0]:opts.map(function(_,k){return k});
  opts.forEach(function(o,k){h+='<label class="opt"><input type="radio" name="r'+ti+'_'+ii+'" value="'+vals[k]+'"><span>'+E(o)+'</span></label>'});h+='</div>'})}
 else if(t.type==='gap'){t.items.forEach(function(it,ii){
  var inp='<input class="gap" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="gap">',q=E(it.q);
  q=/_{2,}/.test(q)?q.replace(/_{2,}/,inp):q+' '+inp;
  h+='<div class="q" id="q'+ti+'_'+ii+'"><div class="qt"><span class="n">'+(base+ii+1)+'.</span>'+q+'</div></div>'})}
 else{t.left.forEach(function(l,i){
  var sel='<select><option value="-1">?</option>'+t.right.map(function(r,k){return'<option value="'+k+'">'+E(r)+'</option>'}).join('')+'</select>';
  h+='<div class="q" id="q'+ti+'_'+i+'"><div class="qt"><span class="n">'+(base+i+1)+'.</span>'+E(l)+' &nbsp; '+sel+'</div></div>'})}
 return h+'</div>'}
function renderText(t){
 var M=mc(t.m),h='<div class="in"><article class="txt" id="txt" style="--c:'+M.c+';--s:'+M.s+';--d:'+M.d+'">';
 h+='<header class="th"><div class="tg">Module '+t.m+' · '+E(M.name)+'</div><h2>'+E(t.title)+'</h2><div class="chips"><span class="chip">Lesson '+t.id+'</span><span class="chip">🎧 Listening</span></div></header>';
 h+='<div class="pic">'+(t.b?'<img src="'+url(t.id)+'banner.jpg" alt="">':'<div class="scene">'+t.emo.map(function(x){return'<i>'+x+'</i>'}).join('')+'</div>')+'</div>';
 h+='<div class="card player" id="pl"><button class="play" id="pb" aria-label="Play">▶</button><div class="pl"><b>Listen to the recording <span class="eq"><u></u><u></u><u></u><u></u></span></b><div class="bar" id="bar"><span></span></div><div class="tm"><span id="t1">0:00</span><span id="t2">0:00</span></div><div class="cnt">Listen twice: <span class="dot"></span><span class="dot"></span></div></div><audio id="au" preload="auto" src="'+url(t.id)+'audio.mp3"></audio></div>';
 h+='<div class="card"><h3><span class="tn">🔑</span>Key words</h3><p class="uk">Натисни на слово — почуєш його. Подивись на них перед прослуховуванням.</p><div class="kw">'+t.kw.map(function(k){return'<button type="button" data-w="'+E(k[0])+'"><i>'+k[1]+'</i><span>'+E(k[0])+'</span></button>'}).join('')+'</div></div>';
 var base=0;t.tasks.forEach(function(k,ti){h+=taskHtml(ti,k,base);base+=k.type==='match'?k.left.length:k.items.length});
 h+='<div class="card"><div class="row"><button class="b" id="chk">✔ Перевірити</button><button class="b g" id="again" style="display:none">↻ Ще раз</button><span class="score" id="score"></span></div><div class="res" id="res"><div class="stars" id="stars"></div><div class="msg" id="msg"></div></div></div>';
 var prev='',n=0,one=true,w0=t.script[0].who;t.script.forEach(function(s){if(s.who!==w0)one=false});
 var tr='';t.script.forEach(function(s){(s.text.match(/[^.!?]+[.!?]*\s*/g)||[s.text]).forEach(function(x){x=x.trim();if(!x)return;tr+='<span class="sp1" data-n="'+x.length+'">'+((one||s.who===prev)?'':'<span class="who">'+E(s.who)+':</span>')+E(x)+'</span>';prev=s.who})});
 h+='<div class="card tr" id="trc"><h3><span class="tn">📄</span>Текст запису</h3><p class="uk">Слухай ще раз і стеж за підсвіткою.</p>'+tr+'</div>';
 h+='<div class="card spk"><h3><span class="tn">🗣️</span>Speak</h3><p class="uk">Поговоріть у парі або з учителем.</p><ol>'+t.speak.map(function(x){return'<li>'+E(x)+'</li>'}).join('')+'</ol></div>';
 var p=T[t.i-1],nx=T[t.i+1];
 h+='<div class="pn">'+(p?'<a href="'+url(p.id)+'" data-go="'+p.id+'"><small>← Попередній</small>'+p.id+' · '+E(p.title)+'</a>':'<span></span>')+(nx?'<a class="r" href="'+url(nx.id)+'" data-go="'+nx.id+'"><small>Наступний →</small>'+nx.id+' · '+E(nx.title)+'</a>':'<span></span>')+'</div>';
 h+='</article><footer>«Від вправи до спілкування» · Дідух Л. М. · Брусилів · 2026</footer></div>';
 document.getElementById('view').innerHTML=h;
 wire(t);
}
function stopAudio(){if(au){try{au.pause()}catch(e){}au=null}if(window.speechSynthesis)try{speechSynthesis.cancel()}catch(e){}}
function norm(s){return(s||'').toLowerCase().replace(/[.,!?;:'’]/g,'').replace(/\s+/g,' ').trim()}
function mark(el,ok){el.classList.remove('ok','no');el.classList.add(ok?'ok':'no');var m=el.querySelector('.mark');if(!m){m=document.createElement('span');m.className='mark';el.appendChild(m)}m.className='mark '+(ok?'ok':'no');m.textContent=ok?'✓':'✗'}
function fmt(x){x=Math.floor(x||0);return Math.floor(x/60)+':'+('0'+x%60).slice(-2)}
function wire(t){
 var a=au=document.getElementById('au'),pb=document.getElementById('pb'),bar=document.querySelector('#bar span'),t1=document.getElementById('t1'),t2=document.getElementById('t2'),pl=document.getElementById('pl'),dots=document.querySelectorAll('.dot'),pc=0;
 var sp=[].slice.call(document.querySelectorAll('.sp1')),tot=0;sp.forEach(function(x){tot+=+x.getAttribute('data-n')+8});
 pb.onclick=function(){if(a.paused){var p=a.play();if(p&&p.catch)p.catch(function(){})}else a.pause()};
 a.onplay=function(){pb.textContent='❚❚';pl.classList.add('playing')};a.onpause=function(){pb.textContent='▶';pl.classList.remove('playing')};
 a.onended=function(){pb.textContent='▶';pl.classList.remove('playing');pc++;if(dots[pc-1])dots[pc-1].classList.add('on');sp.forEach(function(x){x.classList.remove('on')})};
 a.ontimeupdate=function(){bar.style.width=(a.duration?a.currentTime/a.duration*100:0)+'%';t1.textContent=fmt(a.currentTime);
  if(a.duration){var tt=a.currentTime/a.duration*tot,acc=0;sp.forEach(function(x){var n=+x.getAttribute('data-n')+8;x.classList.toggle('on',tt>=acc&&tt<acc+n&&!a.paused);acc+=n})}};
 a.onloadedmetadata=function(){t2.textContent=fmt(a.duration)};
 document.getElementById('bar').onclick=function(e){var r=this.getBoundingClientRect();if(a.duration)a.currentTime=(e.clientX-r.left)/r.width*a.duration};
 a.addEventListener('contextmenu',function(e){e.preventDefault()});
 var kb=document.querySelectorAll('.kw button'),ss=window.speechSynthesis;
 [].forEach.call(kb,function(b){b.onclick=function(){if(!ss)return;ss.cancel();var u=new SpeechSynthesisUtterance(b.getAttribute('data-w'));u.lang='en-GB';u.rate=.85;b.classList.add('sp');u.onend=u.onerror=function(){b.classList.remove('sp')};ss.speak(u)}});
 var res=document.getElementById('res');
 document.getElementById('chk').onclick=function(){var sc=0,tt=0;
  t.tasks.forEach(function(k,ti){(k.items||[]).forEach(function(it,ii){var q=document.getElementById('q'+ti+'_'+ii),ok=false;tt++;
   if(k.type==='tf'||k.type==='mcq'){var r=q.querySelector('input:checked');ok=!!r&&(+r.value===(k.type==='tf'?(it.a?1:0):it.a))}
   else if(k.type==='gap'){var v=norm(q.querySelector('input').value);ok=it.a.some(function(x){return norm(x)===v})}
   if(ok)sc++;mark(q,ok)});
   if(k.type==='match')k.left.forEach(function(_,i){var q=document.getElementById('q'+ti+'_'+i),ok=+q.querySelector('select').value===k.a[i];tt++;if(ok)sc++;mark(q,ok)})});
  document.getElementById('score').textContent=sc+' / '+tt;document.getElementById('again').style.display='inline-block';
  var p=sc/tt;res.classList.add('show');
  document.getElementById('stars').textContent=p>=.9?'⭐⭐⭐':p>=.6?'⭐⭐':p>0?'⭐':'';
  document.getElementById('msg').textContent=p>=.9?'Excellent! Чудово!':p>=.6?'Good job! Непогано, послухай ще раз.':'Listen again and try once more!';
  document.getElementById('trc').classList.add('show');
  if(p>=.9){var c=document.createElement('div');c.className='conf';var EM=['🎉','⭐','🎊','✨'];for(var i=0;i<26;i++){var e=document.createElement('i');e.textContent=EM[i%4];e.style.left=Math.random()*100+'%';e.style.fontSize=(18+Math.random()*20)+'px';e.style.animationDelay=Math.random()*.8+'s';c.appendChild(e)}document.body.appendChild(c);setTimeout(function(){c.remove()},3800)}};
 document.getElementById('again').onclick=function(){
  [].forEach.call(document.querySelectorAll('#txt input[type=radio]'),function(x){x.checked=false});[].forEach.call(document.querySelectorAll('#txt .gap'),function(x){x.value=''});
  [].forEach.call(document.querySelectorAll('#txt select'),function(x){x.value='-1'});[].forEach.call(document.querySelectorAll('#txt .ok,#txt .no'),function(x){x.classList.remove('ok','no')});
  [].forEach.call(document.querySelectorAll('#txt .mark'),function(x){x.remove()});document.getElementById('score').textContent='';res.classList.remove('show');document.getElementById('trc').classList.remove('show');this.style.display='none';
  window.scrollTo({top:document.getElementById('pl').offsetTop-80,behavior:'smooth'})};
}
/* ---------- старт ---------- */
shell();
var start=meta('app-id');if(start&&!BY[start])start='';
go(start,null);
try{history.replaceState({id:start},'',location.href)}catch(e){}
})();
