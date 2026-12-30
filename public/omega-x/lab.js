import {report,methods,tones as palette,overview,experiment} from './research.js'
import {scene} from './scene.js'
import {profiles,discovery} from './registry.js'
import {defaults,simulate,VERSION} from './engine.js'
const $=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),fmt=x=>Number(x).toFixed(4)
const symbol={
home:'M3 4h7v7H3z M14 4h7v5h-7z M3 15h7v5H3z M14 13h7v7h-7z',round:'M4 4h16v12H9l-5 4z M8 9h8 M8 12h4',agents:'M12 3l8 5v9l-8 5-8-5V8z M4 8l8 5 8-5 M12 13v9 M12 3v5',projects:'M3 6h7l2 2h9v12H3z',radar:'M12 3a9 9 0 1 0 9 9 M12 7a5 5 0 1 0 5 5 M12 12l9-9',math:'M5 18h14 M7 15l3-7 4 6 3-7 M3 4v17',alg:'M8 5l-6 7 6 7 M16 5l6 7-6 7 M14 3l-4 18',model:'M12 3l10 6-10 6L2 9z M2 14l10 6 10-6 M12 3v11',sim:'M2 12h5l3-9 4 18 3-9h5',analytics:'M4 4v16h17 M8 15v-5 M13 15V5 M18 15V8',memory:'M3 12a9 9 0 1 0 2-6L3 9 M3 3v6h6 M12 7v6l4 2',library:'M4 4h4v16H4z M11 4v16 M15 5l4-1 3 15-4 1z',journals:'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1z M12 6v14',review:'M12 3l8 3v6q-2 7-8 9-6-2-8-9V6z M8 12l3 3 5-6',publish:'M4 4h10l5 5v11H4z M14 4v5h5 M8 12h7 M8 16h6',cloud:'M6 18a5 5 0 0 1 0-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8z',downloads:'M3 15v5h18v-5 M12 3v12 M7 10l5 5 5-5',notices:'M5 16v-6a7 7 0 0 1 14 0v6l2 2H3z M10 21h4',theme:'M12 6a6 6 0 1 0 .01 0 M12 1v2 M12 21v2 M1 12h2 M21 12h2 M4 4l1 1 M20 4l-1 1 M4 20l1-1 M20 20l-1-1',menu:'M3 5h18 M3 12h18 M3 19h18',full:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',examples:'M5 9a7 7 0 1 1 14 0c0 4-4 4-4 8H9c0-4-4-4-4-8 M10 21h4',send:'M3 20l18-8L3 4l4 8z M7 12h14',settings:'M3 6h8 M15 6h6 M3 17h3 M10 17h11 M11 4h4v4h-4z M6 15h4v4H6z',graph:'M12 3l3 4-3 4-3-4z M4 15l3 3-3 3-3-3z M20 15l3 3-3 3-3-3z M4 15l6-6 M20 15l-6-6 M7 18h10'}
const icon=k=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+(symbol[k]||symbol.home)+'"/></svg>'
const names={home:'مركز القيادة',agents:'فريق البحث',round:'غرفة الاجتماع',projects:'مشاريعي',radar:'رادار الأبحاث',math:'مختبر المعادلات',alg:'الخوارزميات',model:'النموذج الرقمي',sim:'المحاكاة',live:'التجارب الجارية',analytics:'تحليل النتائج',validation:'التحقق العلمي',graph:'شبكة المعرفة',library:'المكتبة العلمية',publish:'استوديو المقال',journals:'دليل المجلات',review:'التحكيم العلمي',cloud:'العمل السحابي',memory:'ذاكرة المخبر',notices:'التنبيهات',downloads:'التنزيلات',health:'سلامة النظام',director:'مكتب المدير',settings:'الإعدادات',examples:'أوامر بحث مقترحة',menu:'القائمة',evidence:'سجل الاستشهادات',saved:'نسخ المقال',study:'دراسة المخطوط الخاص'}
const groups=[['المخبر','home','agents','round','projects'],['البحث والتطوير','radar','math','alg','model','sim','live','analytics','validation'],['المعرفة والنشر','graph','library','publish','journals','review','evidence'],['الإدارة','cloud','memory','notices','downloads','health','director','settings']]
const roles=['ATLAS','ORION','VECTRA','HERMES'],tasks=['الاستكشاف والمراجع','النمذجة والابتكار','المحاكاة والتحقّق','التحكيم والنشر'],tones=['#66bcff','#b391ff','#55eac1','#ffc16c'],marks=['radar','agents','sim','journals']
const actions=(...ks)=>'<div class="flex">'+ks.map(k=>'<button data-nav="'+k+'">'+(names[k]||k)+'</button>').join('')+'</div>',box=t=>'<div class="box">'+t+'</div>',note=t=>'<small class="muted">'+t+'</small>',btn=(id,t)=>'<button id="'+id+'">'+t+'</button>',label=(id,t,v)=>'<label>'+t+'<input id="'+id+'" value="'+esc(v)+'"></label>'
const on=(id,fn)=>$(id).onclick=fn
const drawer=$('drawer'),content=$('content')
const nav=groups.map(([t,...ks])=>'<h4>'+t+'</h4>'+ks.map(k=>'<button class="nav '+(k==='home'?'active':'')+'" data-nav="'+k+'" title="'+names[k]+'">'+icon(({health:'sim',validation:'review',live:'analytics',director:'settings'})[k]||k)+'<span>'+names[k]+'</span></button>').join('')).join('')
$('sidebar').innerHTML=nav
for(let el of document.querySelectorAll('button[data-nav]'))if(!el.innerHTML)el.innerHTML=icon(el.dataset.nav)
$('send').insertAdjacentHTML('afterbegin',icon('send'))
const storage={get(k,d){try{return JSON.parse(sessionStorage.getItem('omegaX-'+location.hash+'-'+k))??d}catch{return d}},set(k,v){try{sessionStorage.setItem('omegaX-'+location.hash+'-'+k,JSON.stringify(v))}catch{throw Error('تعذّر الحفظ على الجهاز. نزّل نسخة.')}}}
if(storage.get('light',false))document.body.classList.add('light')
let items=[],state='unknown',live=false,stamp='',status='',screen='',fail='',lastId=null
function say(t){let n=drawer.open?$('dialogStatus'):$('toast');if(n){n.textContent=t;clearTimeout(n.t);n.t=setTimeout(()=>n.textContent='',6500)}}
function modal(key,html){screen=key;$('heading').textContent=names[key]||key;content.innerHTML='<div class="notice" role="status" id="dialogStatus"></div>'+html;if(!drawer.open)drawer.showModal();drawer.scrollTop=0}
on('close',()=>drawer.close());drawer.onclose=()=>screen=''
function download(name,v,type='application/json'){let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([typeof v==='string'?v:JSON.stringify(v,null,2)],{type}));link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)}
const embedded=window!==parent&&location.pathname.includes('/omega-x/')
async function api(payload){
 if(!embedded)throw Error("افتح المخبر من صفحة الدخول.")
 if(embedded)return new Promise((resolve,reject)=>{
 const token=crypto.randomUUID();function receive(e){if(e.origin!==location.origin||e.source!==parent||e.data?.token!==token)return;clearTimeout(timer);removeEventListener('message',receive);if(e.data.error)reject(Error(e.data.error));else resolve(e.data.result)}
 const timer=setTimeout(()=>{removeEventListener('message',receive);reject(Error('تعذر الاتصال بالمخبر.'))},15000);addEventListener('message',receive);parent.postMessage({type:'omega-x',payload,token},location.origin)})
}
const answered=q=>items.some(x=>x.parent_id===q.id&&x.kind==='answer')
const control=b=>items.find(x=>x.operation==='control'&&x.batch===b)?.action
const pending=q=>q.kind==='question'&&!answered(q)&&!['cancel','stop'].includes(control(q.batch))&&!items.some(x=>x.batch==='global'&&x.action==='stop'&&x.created_at>=q.created_at)
const format=t=>new Date(t).toLocaleString('ar-DZ',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Africa/Algiers'})
const agentHTML=()=>roles.map((a,i)=>{let n=items.filter(x=>x.agent===a&&pending(x)).length;return '<button class="agent" style="--tone:'+tones[i]+'" data-nav="'+a+'"><span class="sigil">'+icon(marks[i]).replaceAll('="20"','="29"')+'</span><span><strong>'+a+'</strong><small>'+tasks[i]+'</small></span><span class="state">'+(!live?'غير متصل':state!=='resume'?'متوقف':n?n+' بانتظار الدور':'متاح')+'</span></button>'}).join('')
function update(){
 $('connection').textContent=live?state==='resume'?'السحابة متصلة':'البحث معلّق':'وضع محلي';$('connection').className=live&&state==='resume'?'online':''
 $('agents').innerHTML=agentHTML()
 $('activity').innerHTML=items.filter(x=>x.operation!=='control').slice(0,4).map(x=>'<button class="log" data-nav="'+esc(x.agent)+'"><b>'+esc(x.agent)+'</b><div>'+esc(x.body)+'</div><small>'+format(x.created_at)+'</small></button>').join('')||'<p class="muted">'+esc(fail||'قراءة دفتر المخبر…')+'</p>'+actions('health','cloud')
 if($('thread'))$('thread').innerHTML=thread(screen)
}
async function sync(){try{let data=await api({op:'feed'});if(!Array.isArray(data.items))throw Error('لا تتوفر جلسة سحابية.');items=data.items;state=data.state;live=true;fail='';stamp=new Date().toLocaleTimeString('fr-FR')}catch(e){fail=e.message;live=false}update()}
async function post(body,agent,button){
 body=body.trim();if(body.length<2||body.length>5000)throw Error('أدخل سؤالًا بين حرفين و5000 حرف.')
 let id=lastId?.key===agent+body?lastId.id:crypto.randomUUID();lastId={key:agent+body,id};button.disabled=true
 try{const r=await api({op:'ask',body,agent,id,language:document.getElementById('language')?.value||'auto'})
 if(!r.duplicate&&r.inserted!==(agent==='ALL'?4:1))throw Error('لم يتم تأكيد الإرسال.')
 lastId=null;await sync();return id}finally{button.disabled=false}
}
$('mission').onsubmit=async e=>{e.preventDefault();let b=$('prompt').value
 try{let id=await post(b,'ALL',$('send'));$('prompt').value='';$('receipt').innerHTML='حُفظ الأمر '+id.slice(0,8)+' للأدوار الأربعة. '+(state==='resume'?'بانتظار دورة البحث.':'البحث معلّق.')+' <button data-nav="projects">متابعة</button>'}catch(er){$('receipt').textContent=er.message+' لم يتأكد الحفظ. احتفظنا بالأمر لإعادة المحاولة.'}}
function record(x){return box('<small>'+esc(x.kind==='question'?'أنت':x.operation==='control'?'قرار المدير':x.agent)+' · '+format(x.created_at)+' '+(x.batch&&x.batch!=='global'?' · '+esc(x.batch.slice(0,8)):'')+'</small><p dir="auto">'+esc(x.body)+'</p>')}
function thread(k){return items.filter(x=>x.operation!=='control'&&(x.agent===k||k==='round')).slice(0,24).map(record).join('')||note(fail||'لا توجد رسائل بعد.')}
function chat(k){
 const all=k==='round'
 modal(k,actions(...roles.filter(a=>a!==k),...all?[]:['round'])+'<p>'+(all?'أمر واحد يمرّ على الوكلاء الأربعة بالتتابع.':tasks[roles.indexOf(k)])+'</p>'+note('تظهر الإجابات بعد المعالجة السحابية الدورية. لا تستخدم المحادثة مفاتيح مدفوعة.')+'<textarea id="msg" maxlength="5000" dir="auto" placeholder="اكتب سؤالك أو توجيهك العلمي"></textarea><div class="flex"><select id="language" aria-label="لغة الرد"><option value="auto">لغة السؤال</option><option value="ar">العربية</option><option value="en">English</option><option value="fr">Français</option></select><button class="primary" id="ask">إرسال '+(all?'للفريق':'للوكيل')+'</button>'+btn('refresh','تحديث')+btn('saveChat','تصدير السجل')+'</div><div id="thread">'+thread(k)+'</div>')
 $('msg').value=storage.get('msg'+k,'');$('msg').oninput=()=>storage.set('msg'+k,$('msg').value)
 on('ask',async e=>{try{let t=$('msg');await post(t.value,all?'ALL':k,e.currentTarget);t.value='';storage.set('msg'+k,'');say('تم حفظ السؤال الخاص.')}catch(err){say(err.message)}});on('refresh',sync);on('saveChat',()=>download(k+'.json',items.filter(x=>all||x.agent===k)))
}
const parts=['الهيكل','المحركات','الكاميرا','البطارية','المحاور'],explain=['اسحب للتدوير وحدّد مكوّنًا للفحص','دوران المراوح توضيحي، بلا قياس للسرعة','وحدة استشعار توضيحية، لا يوجد بث حي','التفريغ الكهربائي غير معاير في المحاكاة المبسطة','X وY وZ مع إسقاط القوة عند تشغيل المحاكاة']
function selectPart(i){$('parts').innerHTML=parts.map((p,j)=>'<button data-part="'+j+'" class="'+(i===j?'chosen':'')+'">'+p+'</button>').join('');$('partText').textContent=explain[i];drone.part(i)}
const drone=scene($('drone'),selectPart);selectPart(0)
let active=2
let params=storage.get('params',{...defaults,horizon:10}),runs=[],idx=0,playing=false,clock=0,seed=42
function stop(){playing=false;drone.play(false);$('play').textContent='▶';$('play').title='تشغيل'}
function seek(i){idx=Math.min(runs[0].rows.length-1,Math.max(0,Math.round(i)));$('time').value=idx;$('read').textContent=runs[active].rows[idx].t.toFixed(2)+' s';drone.frame(runs[active].rows,idx);plot()}
function loop(t){if(!playing)return;if(!clock)clock=t-idx*runs[0].parameters.dt*1000;let i=Math.floor((t-clock)/1000/runs[0].parameters.dt);if(i!==idx)seek(i);if(i>=runs[0].rows.length-1)stop();else requestAnimationFrame(loop)}
function start(){if(playing)return;if(idx>=runs[0].rows.length-1)seek(0);playing=true;clock=0;drone.play(true);$('play').textContent='Ⅱ';$('play').title='إيقاف مؤقت';requestAnimationFrame(loop)}
on('play',()=>playing?stop():start());$('time').oninput=e=>{stop();seek(+e.target.value)}
function plot(){
 if(!runs.length)return
 const c=$('graph'),w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio),g=c.getContext('2d')
 c.width=w*d;c.height=h*d;g.scale(d,d)
 const ymax=Math.max(.01,...runs.flatMap(r=>r.rows.map(v=>v.error)))*1.06,X=i=>36+(w-48)*i/(runs[0].rows.length-1),Y=v=>h-21-v/ymax*(h-32)
 g.font='11px monospace';g.direction='ltr';g.fillStyle='#859bb2'
 for(let j=0;j<5;j++){let y=Y(j*ymax/4);g.fillText((j*ymax/4).toFixed(2),0,y+4);g.strokeStyle='#81acc328';g.beginPath();g.moveTo(36,y);g.lineTo(w,y);g.stroke();g.fillText((j*params.horizon/4).toFixed(1),36+(w-64)*j/4,h-3)}
 for(let j=0;j<runs.length;j++){if(j!==active&&j!==0&&j!==1)continue;let col=palette[j];g.beginPath();g.lineWidth=j===active?3:1.5;g.strokeStyle=col;runs[j].rows.forEach((r,i)=>g.lineTo(X(i),Y(r.error)));g.stroke();g.beginPath();g.arc(X(idx),Y(runs[j].rows[idx].error),4,0,Math.PI*2);g.fillStyle=col;g.fill()}
 g.fillStyle='#79aacf9c';g.fillRect(X(idx),6,1,h-25)
}
$('graph').onclick=e=>{stop();seek((e.offsetX-36)/(e.target.clientWidth-48)*(runs[0].rows.length-1));$('read').textContent+=' · '+fmt(runs[active].rows[idx].error)+' m'}
new ResizeObserver(plot).observe($('graph'))
function run(q){
 const results=methods.map(m=>simulate(q,m,'noise',seed));stop();params=q;runs=results;idx=0;$('time').max=runs[0].rows.length-1;$('time').value=0;$('read').textContent='0.00 s'
 $('metrics').innerHTML=runs.map((r,i)=>'<button data-result="'+i+'" aria-pressed="'+(i===active)+'" style="color:'+palette[i]+'">'+r.method+' &nbsp;'+fmt(r.metrics.rmse)+' m</button>').join('')+note('RMSE · اختر متحكمًا لعرض مساره إلى جانب PID وMPC')
 drone.frame(null,0);plot()
}
run(params)
function exportCSV(){download('comparison.csv','time_s,'+methods.map(m=>m+'_error_m').join(',')+','+methods[active]+'_x,y,z,targetX,targetY,targetZ\n'+runs[0].rows.map((a,i)=>{let b=runs[active].rows[i];return [a.t,...runs.map(x=>x.rows[i].error),...b.x,...b.r].join(',')}).join('\n'),'text/csv')}
function model(k){
 const fields={mass:'الكتلة (kg)',drag:'المقاومة (N·s/m)',lag:'تأخر القوة (s)',horizon:'المدة (s)',disturbanceAmplitude:'الاضطراب (N)',noiseSigma:'ضوضاء الموضع (m)',forceLimit:'حد القوة لكل محور (N)',kp:'Kp',ki:'Ki',kd:'Kd',mpcNp:'أفق MPC',mpcQpos:'Qp',mpcQvel:'Qv',mpcR:'R'}
 modal(k,note('تُحسب المقارنة محليًا بخطوة 20 ms وبذرة 42. النموذج ثلاثي المحاور ولا يحاكي اتجاه الجسم.')+'<div class="grid"><label>المسار<select id="route">'+['circle','helix','figure8','hover'].map(x=>'<option '+(params.trajectory===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>الاضطراب<select id="dist">'+['gust','random','step','sinusoidal','constant','none'].map(x=>'<option '+(params.disturbanceType===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'+Object.keys(fields).map(x=>label(x,fields[x],params[x])).join('')+'</div><button class="primary" id="calc">احسب وقارن</button> '+btn('initial','القيم الأصلية')+actions('alg','math','analytics','validation'))
 on('calc',()=>{try{let q={...params,trajectory:$('route').value,disturbanceType:$('dist').value};for(let x in fields){if(!$(x).value.trim())throw Error('أكمل المعاملات');q[x]=Number($(x).value)}if(!Number.isInteger(q.mpcNp)||q.horizon>30)throw Error('اختر أفقًا صحيحًا ومدة حتى 30 ثانية');run(q);storage.set('params',params);drawer.close();start()}catch(e){say(e.message)}})
 on('initial',()=>{run({...defaults,horizon:10});storage.set('params',params);model(k)})
}
function analyze(k){
 const [a,b]=runs.map(r=>r.metrics),delta=(b.rmse-a.rmse)*1000
 modal(k,'<p>'+esc(params.trajectory)+' · '+esc(params.disturbanceType)+' · '+params.horizon+' s</p><div style="overflow:auto"><table dir="ltr"><tr><th>Metric</th>'+methods.map(m=>'<th>'+m+'</th>').join('')+'</tr>'+Object.keys(a).map(x=>'<tr><td>'+x+'</td>'+runs.map(r=>'<td>'+fmt(r.metrics[x])+'</td>').join('')+'</tr>').join('')+'</table></div>'+box('فرق الخطأ بين MPC وPID يساوي '+fmt(delta)+' مم. '+(delta>0?'تفوّق PID في هذه الحالة.':delta<0?'تفوّق MPC في هذه الحالة.':'تعادل المتحكمان.')+' جهد التحكم تكامل مربع القوة وليس استهلاك البطارية.')+btn('explain','اطلب تفسير VECTRA')+actions('alg','sim','csv','validation')+experiment())
 on('explain',()=>{chat('VECTRA');$('msg').value='فسّر هذه المقارنة المحلية واقترح اختبارًا مضادًا. '+JSON.stringify({params,seed,results:runs.map(({method,metrics})=>({method,metrics}))})})
}

let manuscript=storage.get('paper',''),sources=storage.get('refs',[]),journal=storage.get('journal',0),returned=[]
const original=href=>{try{const url=new URL(href);return url.protocol==='https:'?esc(url.href):'#'}catch{return '#'}}
const doiurl=s=>'https://doi.org/'+encodeURI(s)
const byDOI=d=>sources.find(s=>s.doi.toLowerCase()===d.toLowerCase())
const valid=s=>s.checked&&s.place?.trim()&&s.affiliation?.trim()&&s.claim?.trim()&&s.peer&&s.year<=new Date().getFullYear()&&(s.year>=new Date().getFullYear()-4||s.classic?.trim())&&s.metadata&&s.type==='journal-article'&&!s.withdrawn
function audit(){
 const n=sources.length,verified=sources.filter(valid).length,marks=[...manuscript.matchAll(/\[(\d+)\]/g)].map(m=>+m[1])
 const missing=sources.map((s,i)=>i+1).filter(n=>!marks.includes(n)),bad=[...new Set(marks.filter(n=>n<1||n>sources.length))]
 const pass=n>=10&&n<=25&&verified===n&&!bad.length&&!missing.length&&new Set(sources.map(s=>s.doi.toLowerCase())).size===n
 return box('<h3>'+ (pass?'اكتملت قائمة التدقيق الأولي · تنتظر مراجعة المدير':'مسودة · لم يكتمل التوثيق')+'</h3><p>'+n+' مرجعًا فريدًا من أصل 10–25 · مستوفٍ لفحص الباحث '+verified+'</p>'+note('تستند المراجعة إلى بيانات الناشر وتأكيد المدير لكل مرجع. لا تضمن مطابقة الادعاء أو قبول المجلة.')+(missing.length?'<p>مراجع بلا إحالة في المتن '+missing.join('، ')+'</p>':'')+(bad.length?'<p>إحالات بلا مصدر '+bad.join('، ')+'</p>':''))
}
function saveSources(){storage.set('refs',sources)}
function literature(k){
 modal(k,note('كلمات عامة فقط. تُرسل عبارة البحث إلى Crossref عند الضغط. لا تضع فرضيات خاصة هنا.')+'<input dir="ltr" id="terms" placeholder="quadrotor control · uncertainty"><select id="period"><option>آخر 24 شهرًا</option><option>أعمال تأسيسية</option></select>'+btn('lookup','بحث بالمراجع')+' <div id="hits"></div>'+actions('evidence','journals','library'))
 let offset=0
 async function load(more=false){
  const hits=$('hits'),term=$('terms').value.trim();if(!term)return say('أدخل كلمات للبحث')
  if(!more){offset=0;returned=[]}
  hits.textContent='جارٍ البحث…'
  try{let res=await discovery(term,$('period').selectedIndex===1,offset);returned.push(...res.items);offset=res.next;hits.innerHTML=returned.map((s,i)=>box('<a target="_blank" rel="noreferrer" href="'+original(doiurl(s.doi))+'">'+esc(s.title)+'</a>'+note(esc(s.source)+' · '+esc(s.year))+'<button data-add="'+i+'">تحقق وأضف</button>')).join('')||'لا توجد نتائج';if(offset!=null){hits.insertAdjacentHTML('beforeend',btn('next','المزيد'));on('next',()=>load(true))}}
  catch{hits.innerHTML='تعذّر الاستعلام. <a target="_blank" rel="noreferrer" href="https://search.crossref.org/?q='+encodeURIComponent(term)+'">فتح البحث في Crossref</a>'}
 }
 on('lookup',()=>load());$('terms').onchange=()=>offset=0
}
async function addReference(d){
 const doi=d.replace(/^https?:\/\/doi\.org\//i,'').trim().toLowerCase()
 if(!/^10\.\d{4,9}\/\S+$/.test(doi))return say('معرّف DOI غير صالح')
 if(byDOI(doi))return say('المرجع مسجّل بالفعل')
 if(sources.length>=25)return say('بلغت الحد الأعلى 25 مرجعًا.')
 say('جارٍ جلب السجل من Crossref…')
 try{
 const r=await fetch('https://api.crossref.org/works/'+encodeURIComponent(doi),{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error()
 const s=(await r.json()).message
 if(s.DOI.toLowerCase()!==doi||!s.title?.[0])throw Error()
 if(byDOI(doi)||sources.length>=25)return
 sources.push({doi,title:s.title[0],journal:s['container-title']?.[0],authors:(s.author||[]).map(a=>[a.family,a.given].filter(Boolean).join(' ')).join(', '),affiliation:[...new Set((s.author||[]).flatMap(a=>(a.affiliation||[]).map(v=>v.name)))].join(' · '),year:s.published?.['date-parts']?.[0]?.[0],online:s['published-online']?.['date-parts']?.[0]?.join('-'),type:s.type,withdrawn:!!s['update-to']?.some(u=>/retraction|withdrawal/i.test(u.type)),metadata:true});saveSources();evidence()
 }catch{say('تعذّر تأكيد المعرّف. لم يُضف إلى القائمة.')}
}
function evidence(){
 modal('evidence',audit()+note('أعط الأولوية للأبحاث الحديثة المحكمة من جامعات رائدة. راجع تاريخ الإتاحة وحالة السحب والانتماءات في صفحة الناشر. اربط كل مصدر برقم مستقل في النص مثل [1].')+label('doi','معرّف المصدر','')+btn('verify','تحقق وأضف')+actions('radar','publish')+sources.map((r,i)=>box('<details><summary>['+(i+1)+'] '+esc(r.title)+' '+(valid(r)?'✓':'')+'</summary><a href="'+original(doiurl(r.doi))+'" target="_blank" rel="noreferrer">'+esc(r.doi)+'</a>'+note(esc([r.journal,r.year,r.online,r.type].filter(Boolean).join(' · ')))+label('a'+i,'الجامعة حسب المصدر',r.affiliation||'')+label('q'+i,'الادعاء المدعوم',r.claim||'')+label('l'+i,'الصفحة أو القسم',r.place||'')+label('c'+i,'مبرر اعتماد مصدر تأسيسي قديم',r.classic||'')+'<label><input id="p'+i+'" type="checkbox" '+(r.peer?'checked':'')+'> تحققت من التحكيم</label><br><label><input type="checkbox" id="v'+i+'" '+(r.checked?'checked':'')+'> راجعت الأصل والتصحيحات وعدم السحب</label><div class="flex"><button data-review="'+i+'">حفظ التدقيق</button><button data-delete="'+i+'">حذف المرجع المحلي</button></div></details>')).join(''))
 on('verify',()=>addReference($('doi').value))
}
function paper(){
 modal('publish','<div id="auditLive">'+audit()+'</div><select id="journal">'+profiles.map((p,i)=>'<option value="'+i+'" '+(journal===i?'selected':'')+'>'+esc(p.title)+'</option>').join('')+'</select>'+note('محرر مسودة مؤقتة للجلسة. استخدم [1] و[2] للإحالات واحفظ نسخة قبل تغيير القائمة.')+'<textarea id="paper" dir="auto" rows="12" placeholder="Title · Abstract · Methods · Results · Limitations · References">'+esc(manuscript)+'</textarea><div class="flex">'+btn('snapshot','حفظ نسخة')+btn('md','Markdown')+btn('print','معاينة وطباعة PDF')+btn('request','مراجعة HERMES')+'</div>'+actions('evidence','saved','journals','study'))
 $('paper').oninput=e=>{manuscript=e.target.value;storage.set('paper',manuscript);$('auditLive').innerHTML=audit()}
 $('journal').onchange=e=>{journal=+e.target.value;storage.set('journal',journal)}
 const full=()=>['INTERNAL DRAFT — '+profiles[journal].title,manuscript,'References under review',...sources.map((s,i)=>'['+(i+1)+'] '+[s.authors,s.title,s.journal,s.year,doiurl(s.doi)].join('. '))].join('\n\n')
 on('snapshot',()=>{storage.set('versions',[{created:new Date().toISOString(),text:full(),manuscript,sources,journal},...storage.get('versions',[])].slice(0,25));say('حُفظت نسخة على هذا الجهاز')})
 on('md',()=>download('draft.md',full(),'text/markdown'));on('print',()=>{modal('publish',audit()+box('<p dir="auto">'+esc(full())+'</p>')+btn('goPrint','طباعة أو حفظ PDF'));on('goPrint',()=>window.print())})
 on('request',()=>{let t='راجع هذه المسودة واكتمال 10 إلى 25 مرجعاً من المصادر الأصلية.\n'+full();if(t.length>5000)return say('قسّم النص لمقاطع حتى 5000 حرف لكل رسالة.');chat('HERMES');$('msg').value=t})
}
function controls(k){
 modal(k,box('<h3>'+(live?state==='resume'?'الاستقبال مفعّل':'المهام معلّقة':'الاتصال غير مؤكد')+'</h3><p>تُحفظ الأوامر في المخبر. تعالجها مهمة ChatGPT كل ست ساعات عند توافر الخدمة. لا يلزم ترك الصفحة مفتوحة.</p>'+note('يتحقق الفريق من قرارات الإيقاف عند بداية كل مرحلة وقبل الحفظ. لا تتوقف عملية حساب جارية لحظيًا. الإيقاف الشامل يلغي الطلبات الأقدم عند الاستئناف.'))+'<div class="flex"><button data-ctrl="pause">تعليق الكل</button><button data-ctrl="resume">استئناف الكل</button><button data-ctrl="stop">إيقاف شامل</button></div>'+actions('projects','health','memory')+note('المحاكاة المحلية تتوقف عند إغلاق الصفحة. لا تتطلب هذه المعاينة مفتاح ذكاء اصطناعي مدفوعًا.'))
}
function projects(k){
 const batches=[...new Set(items.filter(x=>x.kind==='question'&&x.batch).map(x=>x.batch))]
 modal(k,btn('refresh','تحديث')+actions('cloud','memory')+(batches.map(id=>{
 let qs=items.filter(q=>q.batch===id&&q.kind==='question'),done=qs.filter(answered).length
 if(k==='live'&&done===qs.length)return ''
 let stopped=control(id)==='cancel'||qs.every(q=>!pending(q)&&!answered(q)),pause=state!=='resume'||control(id)==='pause'
 return box('<b>'+esc(id.slice(0,8))+' · '+(done===qs.length?'اكتملت الردود':stopped?'أُلغي':pause?'معلّق':'بانتظار المعالجة')+'</b><p>'+esc(qs[0].body)+'</p>'+note('وصلت '+done+' من '+qs.length+' ردود. راجع الدليل قبل الاعتماد.')+'<progress value="'+done+'" max="'+qs.length+'"></progress><div class="flex">'+(stopped||done===qs.length?'':['pause','resume','cancel'].map((act,i)=>'<button data-ctrl="'+act+'" data-batch="'+esc(id)+'">'+['تعليق','استئناف','إلغاء'][i]+'</button>').join(''))+'</div>'+roles.map(a=>items.find(x=>x.parent_id&&qs.some(q=>q.id===x.parent_id)&&x.agent===a)).filter(Boolean).map(record).join(''))
 }).join('')||note(live?'لا توجد مهام مطابقة في أحدث السجلات.':'حالة المهام غير متاحة.')))
 on('refresh',async()=>{await sync();projects(k)})
}
function historyPage(k){
 modal(k,actions('projects','cloud')+label('filter','بحث في السجلات','')+'<div id="old"></div>'+btn('more','سجلات أقدم')+btn('json','تنزيل السجل'))
 let list=items.slice();function updateOld(){const f=$('filter').value.toLowerCase();$('old').innerHTML=list.filter(x=>(x.body+x.agent).toLowerCase().includes(f)).map(record).join('')||note(fail||'لا نتائج')}
 updateOld();$('filter').oninput=updateOld;on('json',()=>download('journal.json',list));on('more',async()=>{try{let r=await api({op:'feed',offset:list.length});if(!r.items.length)return say('انتهى السجل');list=[...list,...r.items.filter(x=>!list.some(y=>y.id===x.id))];updateOld()}catch(e){say(e.message)}})
}
function validation(k){
 let same=simulate(params,'MPC','noise',seed),fine=simulate(params,'MPC','noise',seed,2),delta=Math.abs(same.metrics.rmse-fine.metrics.rmse),ok=delta<=Math.max(1e-4,.01*fine.metrics.rmse)
 modal(k,box('تكرار النتيجة بنفس البذرة · '+(same.metrics.rmse===runs[1].metrics.rmse?'نجح':'يحتاج مراجعة')+'<p>تأثر RMSE بتنصيف خطوة التكامل · '+fmt(delta*1000)+' مم</p>'+note(ok?'ضمن تسامح الفحص الداخلي.':'يتجاوز تسامح الفحص الداخلي.')+note('نموذج انتقالي مبسط. التحقق الميداني والسبق العلمي والمراجعة المستقلة قيد الانتظار.'))+audit()+actions('evidence','HERMES','analytics'))
}
function open(k){
 if(roles.includes(k)||k==='round')return chat(k)
 switch(k){
 case 'menu':return modal(k,nav)
 case 'home':drawer.close();window.scrollTo(0,0);return
 case 'agents':return modal(k,agentHTML()+actions('round','projects'))
 case 'settings':return modal(k,actions('director','cloud','health')+btn('switchMode','تبديل المظهر')+box('لغة الواجهة العربية. حدّد لغة الإجابة من المحادثة. الملفات ومسودات هذه الجلسة مؤقتة. نزّل نسخة قبل إغلاقها.'))
 case 'theme':document.body.classList.toggle('light');storage.set('light',document.body.classList.contains('light'));return
 case 'director':return modal(k,box('<h3>مستخدم المخبر</h3><p>قسم الهندسة الكهربائية · جامعة قاصدي مرباح ورقلة</p>'+note(live?'عدد الأسئلة المنتظرة في آخر السجلات '+items.filter(pending).length:'تعذرت قراءة السجل الخاص'))+actions('projects','memory','round','cloud','downloads','settings')+(!embedded?'<p><a target="_top" href="/signout-with-chatgpt?return_to=/">تسجيل الخروج</a></p>':''))
 case 'health':return modal(k,box('حالة صندوق المخبر · '+(live?'متصل':'تعذر الاتصال')+'<p>'+esc(stamp||fail)+'</p>'+note('المحرك المحلي '+VERSION+' · النماذج التوليدية الفورية غير موصولة · لا يتوفر PX4 أو Gazebo في هذه الصفحة.'))+btn('healthCheck','إعادة الفحص')+actions('validation'))
 case 'examples':return modal(k,['ابحث عن أثر اختلاف بيانات المعايرة على تقدير الضرر في محاكاة الدرون المدني. قارن بطرق مرجعية واختبر فرضية قابلة للدحض.','راجع مراجع دراسة المخطوط الخاص وابحث عن دراسات معارضة من جامعات مرموقة. أعد سجلًا من 10 إلى 25 مرجعًا موثقًا.','افحص قابلية تعميم نموذج المراقب تحت تغير ضوضاء القياس. ثبّت بروتوكولًا قبل محاكاة جديدة.'].map(t=>box('<p>'+t+'</p><button data-example="'+t+'">استخدم الأمر</button>')).join(''))
 case 'model':case 'sim':return model(k)
 case 'alg':return modal(k,actions('sim','analytics','math','ORION')+overview()+experiment())
 case 'analytics':return analyze(k)
 case 'csv':return exportCSV()
 case 'full':drawer.close();$('scene').classList.toggle('wide');return
 case 'zoomIn':return drone.view(1.15)
 case 'zoomOut':return drone.view(.87)
 case 'reset':drone.view(0);stop();seek(0);drone.frame(null,0);selectPart(0);return
 case 'validation':case 'review':return validation(k)
 case 'math':return modal(k,[['m dv/dt = f + d − c v','قانون نيوتن مع مقاومة خطية. القوة والاضطراب بالنيوتن والكتلة بالكيلوغرام.','الكتلة '+params.mass+' kg · المقاومة '+params.drag+' N·s/m'],['τ df/dt = u − f','نموذج تأخر القوة من الرتبة الأولى. زيادة الثابت تؤخر الاستجابة.','ثابت الزمن '+params.lag+' s'],['RMSE = √( ∫ ‖p − r‖² dt / T )','الجذر التربيعي لمتوسط مربع المسافة بالمتر. تُحسب المساحة بقاعدة شبه المنحرف.','MPC = '+fmt(runs[1].metrics.rmse)+' m']].map(x=>box('<details><summary class="formula">'+x[0]+'</summary><p>'+x[1]+'</p>'+note(x[2]+' · engine.js / simulate')+'</details>')).join('')+actions('alg','model','ORION','validation')+overview())
 case 'graph':return modal(k,box('<h3>الأدلة العلمية</h3>'+actions('radar','evidence','ATLAS'))+box('<h3>النموذج والفرضيات</h3>'+actions('math','model','ORION'))+box('<h3>المقارنة والنتائج</h3>'+actions('analytics','study','VECTRA'))+box('<h3>المخطوط والتدقيق</h3>'+actions('publish','review','HERMES')))
 case 'radar':return literature(k)
 case 'evidence':return evidence()
 case 'journals':return modal(k,profiles.map(p=>box('<details><summary dir="ltr">'+esc(p.title)+' · '+esc(p.format)+'</summary><p>'+esc(p.focus)+'</p><a target="_blank" rel="noreferrer" href="'+original(p.author_guide)+'">تعليمات الناشر</a> · <a target="_blank" rel="noreferrer" href="'+original(p.format_guide)+'">التنسيق</a>'+p.examples.map(x=>'<p dir="ltr"><a target="_blank" rel="noreferrer" href="'+original(x.doi_url)+'">'+esc(x.title)+'</a></p>').join('')+note('راجع المصدر قبل التقديم. لم تُتحقق الرسوم الحالية.')+'</details>')).join(''))
 case 'publish':return paper()
 case 'study':return modal(k,note('الوثائق الخاصة متاحة من رابط المدير فقط.'))
 case 'saved':return modal(k,storage.get('versions',[]).map((x,i)=>box('<details><summary>'+format(x.created)+'</summary><p dir="auto">'+esc(x.text)+'</p><button data-version="'+i+'">تنزيل النسخة</button></details>')).join('')||note('لا توجد نسخ محلية بعد.'))
 case 'library':return modal(k,actions('evidence','study','saved','journals')+box('استعراض محلي دون رفع إلى السحابة<input id="file" type="file" accept=".pdf,.csv,.md,.txt,.json"><div id="preview"></div>'))
 case 'cloud':return controls(k)
 case 'notices':case 'memory':return historyPage(k)
 case 'live':case 'projects':return projects(k)
 case 'downloads':return modal(k,actions('study','saved','publish')+box(btn('data','بيانات المقارنة CSV')+btn('raw','ملف التجربة JSON')+btn('references','BibTeX')+btn('package','تصدير الجلسة JSON')))
 }
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('button');if(!el)return
 let d=el.dataset
 try{
  if(d.result!==undefined){active=+d.result;document.querySelectorAll('[data-result]').forEach(x=>x.setAttribute('aria-pressed',x===el));stop();seek(idx);return}
  if(el.id==='protocol')return download('AERION-108.json',report)
  if(d.nav)return open(d.nav)
  if(d.part)return selectPart(+d.part)
  if(d.example){$('prompt').value=d.example;drawer.close();$('prompt').focus();return}
  if(d.add)return addReference(returned[+d.add].doi)
  if(d.review){let i=d.review;Object.assign(sources[i],{place:$('l'+i).value,claim:$('q'+i).value,affiliation:$('a'+i).value,classic:$('c'+i).value,peer:$('p'+i).checked,checked:$('v'+i).checked});saveSources();return evidence()}
  if(d.delete&&confirm('حذف المرجع من هذه المسودة؟ راجع الترقيم بعد الحذف.')){let n=+d.delete+1;sources.splice(n-1,1);manuscript=manuscript.replace(/\[(\d+)\]/g,(m,x)=>+x===n?'[0]':+x>n?'['+(+x-1)+']':m);storage.set('paper',manuscript);saveSources();return evidence()}
  if(d.version)return download('version-'+d.version+'.md',storage.get('versions',[])[d.version].text,'text/markdown')
  if(d.ctrl){if(['cancel','stop'].includes(d.ctrl)&&!confirm('تأكيد إلغاء المهام المحددة؟ لا يُحذف السجل.'))return
    el.disabled=true;try{await api({op:'control',id:crypto.randomUUID(),batch:d.batch||'global',action:d.ctrl});await sync();open(screen);say('حُفظ قرار المدير.')}finally{el.disabled=false}return}
  if(el.id==='healthCheck'){await sync();open('health')}
  if(el.id==='switchMode')open('theme')
  if(el.id==='data')exportCSV()
  if(el.id==='raw')download('run.json',{params,seed,runs,VERSION})
  if(el.id==='package')download('session.json',{sources,manuscript,journal,params,seed,runs,VERSION,items})
  if(el.id==='references')download('references.bib',sources.map((r,i)=>'@article{ref'+(i+1)+', title={'+r.title.replace(/[{}]/g,'')+'}, doi={'+r.doi+'}, year={'+r.year+'}}').join('\n'),'text/plain')
 }catch(err){say(err.message)}
})
document.addEventListener('change',async e=>{if(e.target.id==='file'&&e.target.files[0]){let f=e.target.files[0];if(f.size>12000000)return say('حدّ العرض المحلي 12 ميغابايت');if(f.type==='application/pdf'){let u=URL.createObjectURL(f);$('preview').innerHTML='<a href="'+u+'" target="_blank" rel="noreferrer">عرض PDF</a>';drawer.addEventListener('close',()=>URL.revokeObjectURL(u),{once:true})}else $('preview').textContent=(await f.text()).slice(0,30000)}})
document.onkeydown=e=>{if(e.key==='Escape'&&!drawer.open)$('scene').classList.remove('wide')}
update();sync();setInterval(()=>{if(!document.hidden)sync()},60000)


