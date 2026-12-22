
const [chapters,parts,refs]=window.bookData;
const $=id=>document.getElementById(id), screenEl=$('screen'), escapeH=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'), esc=escapeH;
let cfg={done:[],saved:[],last:0,font:19,night:false},cached=false,tm;
try{Object.assign(cfg,JSON.parse(localStorage.getItem('venture27')||'{}'))}catch{}
function save(){try{localStorage.setItem('venture27',JSON.stringify(cfg));$('state').textContent='يُحفظ التقدّم على هذا المتصفح'}catch{$('state').textContent='التقدّم متاح لهذه الجلسة فقط'}}
function style(){document.body.classList.toggle('night',cfg.night);document.body.style.setProperty('--fz',cfg.font+'px');save()}
function say(t){$('toast').textContent=t;clearTimeout(tm);tm=setTimeout(()=>$('toast').textContent='',2400)}
$('theme').onclick=()=>{cfg.night=!cfg.night;style()};for(let [b,n] of [['smaller',-2],['bigger',2]])$(b).onclick=()=>{cfg.font=Math.max(15,Math.min(29,cfg.font+n));style();say('حجم خط القراءة '+cfg.font)}
function norm(t){return t.toLowerCase().replace(/[إآأ]/g,'ا').replace(/[ً-ٟـ]/g,'').trim()}
const prompts=[];chapters.forEach((ch,i)=>ch[3].forEach((l,j)=>{if(l.startsWith('>'))prompts.push([i,j,ch[3][j+1]])}));
function route(i){return '#ch-'+chapters[i][1]}
function chapterLink(i){const [p,id,title]=chapters[i];return '<a class="entry '+(i===cfg.last?'here':'')+'" href="'+route(i)+'"><small>'+id+' &nbsp;</small>'+esc(title)+(cfg.done.includes(i)?' ✓':'')+(cfg.saved.includes(i)?' ★':'')+'</a>'}
function home(){screenEl.innerHTML='<div class="hero"><div class="intro"><div class="eyebrow">طبعة 2027 &nbsp; / &nbsp; دليل الذكاء الاصطناعي التطبيقي</div><h1>من الطلب إلى المشروع</h1><p>صُغ طلبًا دقيقًا، اختبر أداء وكيلك، واحسب تكلفة خدمتك قبل عرضها على العميل.</p><div class="tools"><button class="primary" onclick="location.hash=route(cfg.last)">'+(cfg.visited?'متابعة القراءة':'ابدأ القراءة')+' ←</button><button onclick="location.hash=\'lab\'">افتح المختبرات</button></div><div style="margin-top:20px" class="row small"><span>أتممت '+cfg.done.length+' من '+chapters.length+' فصلًا</span><a href="#saved">★ محفوظاتي ('+cfg.saved.length+')</a></div><div class="progress"><i style="width:'+cfg.done.length/chapters.length*100+'%"></i></div></div><div class="scene"><i class="plinth"></i><i class="dot"></i><i class="dot two"></i><i class="dot three"></i><a class="volume" href="'+route(cfg.last)+'" aria-label="افتح الكتاب"><div class="rear"></div><div class="edge"></div><div class="pages"></div><div class="spine">من الطلب إلى المشروع</div><div class="front"><b>من الطلب إلى المشروع</b><img src="cover.webp" width="790" height="790" fetchpriority="high" alt=""><span>دليل الذكاء الاصطناعي  •  2027</span></div></a></div></div><div class="row"><h2>أبواب الكتاب</h2><a href="#index">بحث في الكتاب ←</a></div><div class="shelf">'+Object.entries(parts).map(([p,t])=>{let list=chapters.filter(c=>c[0]==p), start=chapters.indexOf(list[0]);return '<a href="#part-'+p+'"><i aria-hidden="true">←</i><span>الباب '+p+'</span><b>'+esc(t)+'</b><small>'+list.length+(list.length>10?' فصلًا':' فصول')+' &nbsp; • &nbsp; ص '+(10+start)+' – '+(9+start+list.length)+'</small></a>'}).join('')+'</div><p class="small">أُعدّت الطبعة للتدريب والمراجعة المؤسسية. لم يصدر لها اعتماد رسمي. المواعيد المستقبلية خطط معلنة وقد تتغيّر.</p>'}
function catalog(key){
let group=key.split('-')[1],promptMode=key==='prompts',source=key==='refs';
screenEl.innerHTML='<div class="panel"><div class="row"><h2>'+(source?'المراجع والدراسات':group?parts[group]:promptMode?'مكتبة البرومبتات':key==='saved'?'الفصول المحفوظة':'الفهرس الكامل')+'</h2><a href="#home">الرئيسية</a></div><input class="search" type="search" placeholder="ابحث عن كلمة أو موضوع…" aria-label="البحث" id="query"><div id="matches"></div></div>';
function show(){let q=norm($('query').value);
let lines=source?refs.map(([t,u],i)=>norm(t).includes(q)?'<a class="entry" href="'+u+'" target="_blank" rel="noopener">['+(i+1)+'] '+esc(t)+' ↗</a>':''):promptMode?prompts.map(([i,j,msg],idx)=>norm(msg+chapters[i][2]).includes(q)?'<div class="block"><div class="row"><a href="'+route(i)+'">'+chapters[i][1]+' • '+esc(chapters[i][2])+'</a><button data-prompt="'+idx+'">نسخ الطلب</button></div><p>'+esc(msg)+'</p></div>':''):chapters.map(([p,num,t,ls],i)=>(!group||p==group)&&(key!=='saved'||cfg.saved.includes(i))&&norm(num+' '+t+' '+parts[p]+' '+ls.join(' ')).includes(q)?chapterLink(i):'');
$('matches').innerHTML=lines.join('')||'<p>لا توجد عناصر لعرضها.</p>'}
$('query').oninput=show;show()}
function chapter(i){
cfg.last=i;cfg.visited=true;save();let [p,num,t,lines]=chapters[i],n=0,body='';
for(let j=0;j<lines.length;j++){let s=lines[j],v=s.slice(1),m=s[0];
if(m==='#')body+='<h3>'+num+'.'+(++n)+' &nbsp;'+esc(v)+'</h3>';
else if(m&&'?=+>'.includes(m)){let copy=m==='>'?'<button data-prompt="'+prompts.findIndex(r=>r[0]===i&&r[1]===j)+'">نسخ الطلب</button>':'';body+='<div class="block '+(m==='+'?'solution':m==='>'?'':'warm')+'"><div class="row"><b>'+num+'.'+(++n)+' '+esc(v)+'</b>'+copy+'</div>';if(lines[j+1]&&!/^[#?!+~=>$]/.test(lines[j+1]))body+='<p>'+esc(lines[++j])+'</p>';body+='</div>'}
else if(m==='!'){while(lines[j+1]?.startsWith('!'))v+='\n'+lines[++j].slice(1);body+='<pre>'+esc(v)+'</pre>'}
else if(m==='$'){let a=v.split('|');body+='<div class="stripe"><b>'+esc(a[0])+'</b><div>'+esc(a.slice(1).join('|'))+'</div></div>'}
else if(m==='~')body+='<div class="block">'+esc(v.split('|').join(' ← '))+'</div>';
else body+='<p>'+esc(s)+'</p>'}
let nav='<div class="row">'+(i?'<a href="'+route(i-1)+'">→ السابق</a>':'<a href="#home">الرئيسية</a>')+'<button id="complete" class="primary">'+(cfg.done.includes(i)?'✓ أتممت الفصل':'تحديد كمكتمل')+'</button>'+(i+1<chapters.length?'<a href="'+route(i+1)+'">التالي ←</a>':'<a href="#refs">المراجع ←</a>')+'</div>';
screenEl.innerHTML='<div class="layout"><aside class="panel side"><b>'+parts[p]+'</b>'+chapters.map((a,k)=>a[0]===p?chapterLink(k):'').join('')+'<a href="#index">كامل الفهرس ←</a></aside><div class="read panel"><div class="row small"><a href="#part-'+p+'">الباب '+p+' • '+parts[p]+'</a><button id="star">'+(cfg.saved.includes(i)?'★ محفوظ':'☆ حفظ')+'</button></div><h1>'+num+' &nbsp;'+esc(t)+'</h1>'+([7,8,10].includes(p)?'<a href="#lab" class="small jump">تطبيق في المختبر ←</a>':'')+body+'<hr>'+nav+'</div></div>';
for(let [button,field] of [['star','saved'],['complete','done']])$(button).onclick=()=>{if(cfg[field].includes(i))cfg[field]=cfg[field].filter(x=>x!==i);else cfg[field].push(i);save();chapter(i)}}
document.addEventListener('click',async e=>{let v=e.target.dataset.prompt;if(v==null)return;let text=prompts[Number(v)][2];try{await navigator.clipboard.writeText(text);say('تم نسخ الطلب')}catch{let area=document.createElement('textarea');area.value=text;area.style.width='100%';e.target.closest('.block').append(area);area.select();if(document.execCommand('copy')){area.remove();say('تم النسخ')}else say('النص محدد للنسخ اليدوي')}})
function tilt(){
const zone=document.querySelector('.scene'),book=zone.querySelector('.volume');
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
let tick=0, x=0,y=0;
function move(evt){
const r=zone.getBoundingClientRect();
x=(evt.clientX-r.left)/r.width-.5;
y=(evt.clientY-r.top)/r.height-.5;
if(!tick) tick=requestAnimationFrame(()=>{book.style.setProperty('--rx',(-5-21*y)+'deg');book.style.setProperty('--ry',(-20+40*x)+'deg');tick=0})}
function leave(){cancelAnimationFrame(tick);tick=0;book.style.removeProperty('--rx');book.style.removeProperty('--ry')}
zone.addEventListener('pointermove',move,{passive:true});zone.addEventListener('pointerleave',leave);zone.addEventListener('pointercancel',leave);zone.addEventListener('pointerup',leave);
}
function render(){
let key=location.hash.slice(1)||'home',lab=key==='lab';screenEl.hidden=lab;$('labs').hidden=!lab;
document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(key.startsWith('part-')||key.startsWith('ch-')?'index':key)));
if(lab){if(!cached){$('labframe').src='lab.html';cached=true}}
else if(key.startsWith('ch-'))chapter(Math.max(0,chapters.findIndex(c=>c[1]===key.slice(3))));
else if(key==='home'){home();tilt()}else catalog(key);
document.title=(key.startsWith('ch-')?chapters[cfg.last][2]+' | ':'')+'من الطلب إلى المشروع • 2027';screenEl.classList.remove('reveal');void screenEl.offsetWidth;screenEl.classList.add('reveal');window.scrollTo(0,0)}
$('back').onclick=()=>location.hash=route(cfg.last);window.onhashchange=render;style();render()
