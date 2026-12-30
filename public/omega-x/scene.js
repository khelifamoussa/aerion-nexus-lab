// Orthographic 3D scene. Coordinates describe a visual model, not calibrated dimensions.
export function scene(canvas,select){
 const g=canvas.getContext('2d'),pi=Math.PI,cos=Math.cos,sin=Math.sin,TAU=pi*2
 let angle=.48,tilt=.54,zoom=1,part=0,motion=false,phase=0,clock=0,trace=null,frame=null,loc=[],high=false,drag,visible=true
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
 const point=(x,y,z)=>[x*cos(angle)-y*sin(angle),(x*sin(angle)+y*cos(angle))*sin(tilt)-z*cos(tilt),(x*sin(angle)+y*cos(angle))*cos(tilt)+z*sin(tilt)]
 const stroke=(p,col,w=1,close=false,fill='')=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(close)g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(col){g.strokeStyle=col;g.lineWidth=w;g.stroke()}}
 function ellipse(x,y,w,h,c,b='',s=1){g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);if(c){g.fillStyle=c;g.fill()}if(b){g.strokeStyle=b;g.lineWidth=s;g.stroke()}}
 function gradient(x,y,z,v,p){let l=g.createLinearGradient(x,y,z,v);p.forEach((k,i)=>l.addColorStop(i/(p.length-1),k));return l}
 function glow(x,y,r,c){g.shadowBlur=13;g.shadowColor=c;ellipse(x,y,r,r*.7,c);g.shadowBlur=0}
 function render(){
  if(!visible)return
  const W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return
  const d=Math.min(devicePixelRatio||1,2),k=Math.min(W/735,(H-104)/404)*zoom
  if(canvas.width!==Math.round(W*d)||canvas.height!==Math.round(H*d)){canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)}
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);g.lineCap='round';g.lineJoin='round'
  let cx=W*.5,cy=H*.494;loc=[]
  for(let i=1;i<=195;i++)ellipse(((i*3019.18)%W),((i*i*64.3)%H),.4+i%4*.14,.6,i%4?'#85d5fd45':'#80fffdb0')
  g.translate(cx,cy);g.scale(k,k)
  const z=-76,base=point(0,0,z),st=sin(tilt)
  g.save();g.translate(0,base[1]);g.scale(1,Math.max(.27,st))
  for(let j=-12;j<=12;j++){
    stroke([[-560,j*39],[560,j*39]],'#4399bf12',.9)
    stroke([[j*39,-400],[j*39,400]],'#4399bf12',.9)
  }
  for(let r of [112,181,209,286,300,350]){
    g.setLineDash(r===209?[3,6]:[]);ellipse(0,0,r,r,'','#36d5ff39',1.1)
  }
  g.setLineDash([])
  for(let i=0;i<120;i++){let a=i*pi/60,n=i%10?288:295;stroke([[cos(a)*283,sin(a)*283],[cos(a)*n,sin(a)*n]],i%10?'#69ccea76':'#6aeaf9',1.4)}
  for(let i of [0,2.11,4.2]){let a=i+phase*.013;g.beginPath();g.arc(0,0,300,a,a+.56);g.lineWidth=2.5;g.strokeStyle='#43f5f5c0';g.stroke();glow(300*cos(a),300*sin(a),3.7,'#7dfcff')}
  let shadow=g.createRadialGradient(0,0,2,0,0,220);shadow.addColorStop(0,'#03101ee8');shadow.addColorStop(1,'#020a1400');ellipse(0,0,222,222,shadow);g.restore()
  if(trace&&frame){
    const proj=a=>point(a[0]*123,a[1]*123,25*a[2]-89)
    g.setLineDash([5,6]);stroke(trace.map(f=>proj(f.r)),'#efffffbb',2);g.setLineDash([])
    stroke(trace.slice(0,frame.i+1).map(f=>proj(f.x)),'#53eed0',3)
    let p=proj(frame.x);glow(p[0],p[1],5,'#a0fff9')
    if(high){let u=frame.force;stroke([p,[p[0]+u[0]*14,p[1]-u[2]*10]],'#ffc35a',3)}
  }
  let rotors=[[-143,-123],[143,-123],[-143,123],[143,123]].sort((a,b)=>point(...a,0)[2]-point(...b,0)[2])
  const zone=(index,p,size)=>loc.push([index,cx+k*p[0],cy+k*p[1],size*k])
  function beam(a,b,t){
    let x=point(...a),y=point(...b)
    stroke([x,y],'#030910',t+5);stroke([x,y],'#223544',t);stroke([x,[y[0],y[1]-2]],'#516a7e',t*.57);stroke([[x[0],x[1]-t*.2],[y[0],y[1]-t*.2]],'#a4bed0',1.9)
  }
  for(let i of [-1,1]){
   beam([i*33,-34,-14],[i*62,-48,-67],7);beam([i*32,39,-14],[i*62,47,-67],7)
   beam([i*62,-79,-67],[i*62,79,-67],9)
  }
  function motor([x,y]){
    let [mx,my]=point(x,y,14),tone=y>0?'#47f4e6':'#72adff';if(part===1)tone='#ffd160'
    zone(1,[mx,my],58)
    let top=point(x,y,31)[1],w=24
    let metal=gradient(mx-w,0,mx+w,0,['#07101e','#537389','#112232','#040b15','#496682'])
    for(let j=0;j<=30;j+=2){ellipse(mx,my+12-j*cos(tilt),w,st*w,j===8||j===26?tone:metal,j%8===0?'#395673':'')}
    ellipse(mx,top,22,22*st,'#193149','#7fa8bc',2);ellipse(mx,top,16,16*st,'#040e1b',tone,1.4)
    for(let i=0;i<12;i++)ellipse(mx+12*cos(i*pi/6),top+12*st*sin(i*pi/6),2,1.1,'#a4cce0')
    let py=point(x,y,44)[1]
    ellipse(mx,py,99,99*st,motion?'#66daf620':'#79bceb08',part===1?tone:'#85dff952',1)
    g.save();g.translate(mx,py);g.scale(1,st);g.rotate((x*y<0?1:-1)*phase+(x<0?.55:-.8)+(y>0?.38:0))
    for(let j=0;j<2;j++){g.rotate(pi)
     g.beginPath();g.moveTo(0,-5);g.bezierCurveTo(28,-6,49,-21,96,-11);g.lineTo(98,-4);g.bezierCurveTo(65,-4,47,17,0,5);g.closePath()
     g.fillStyle=gradient(0,-15,0,10,['#9db7c5','#2e465c','#081522','#273d54']);g.fill();g.strokeStyle='#7a9dad';g.lineWidth=1.1;g.stroke()
     stroke([[83,-13],[84,-4]],tone,5);stroke([[16,-2],[57,-9],[76,-10]],'#99bcd299',1.3)
    }
    g.restore();ellipse(mx,py,12,10,'#080e17','#7c9db2',1.6);ellipse(mx,py-3,8,6,'#94aabc');ellipse(mx,py-4,5,4,'#253951')
    glow(mx,my+8,3,tone)
  }
  function arm([x,y]){
    let a=point(x*.14,y*.19,2),b=point(x,y,1)
    stroke([a,b],'#020b12',34);stroke([[a[0],a[1]-5],[b[0],b[1]-5]],'#31465b',28)
    stroke([[a[0],a[1]-10],[b[0],b[1]-10]],'#849bab',8);stroke([a,b],'#142335',18)
    stroke([point(x*.48,y*.48,1),point(x*.88,y*.88,1)],'#64f5e4',2.2)
    for(let i of [.42,.76]){let p=point(x*i,y*i,3);ellipse(...p.slice(0,2),13,9,'#2c3c50','#7e9fb7');ellipse(p[0],p[1],7,5,'#071121')}
  }
  rotors.forEach(arm);rotors.slice(0,2).forEach(motor)
  function shell(x,y,w,h,lo,hi,c,edge){
   let corners=[[-.75,-1],[.75,-1],[1,-.6],[1,.65],[.61,1],[-.61,1],[-1,.65],[-1,-.6]]
   let ring=(z,f)=>corners.map(([a,b])=>point(x+a*w*f,y+b*h*f,z)),l=ring(lo,1),u=ring(hi,.92)
   let faces=l.map((p,i)=>[p,l[(i+1)%8],u[(i+1)%8],u[i]])
   for(let f of faces.sort((a,b)=>a[0][2]+a[1][2]-b[0][2]-b[1][2]))stroke(f,'#122033',1,true,gradient(f[0][0],0,f[1][0],0,['#0a1520','#496376','#17273a']))
   stroke(u,edge,1.8,true,gradient(-w,-h,w,h,c))
  }
  shell(0,0,68,89,-25,6,['#b7c5d4','#57728b','#20344d'],'#6fffee')
  shell(0,0,64,85,6,26,['#f0f8fa','#a8bccb','#4e657b','#a2bac9'],'#b6ceda')
  shell(0,-10,36,57,25,41,['#70879b','#192f42','#314962'],part===3?'#ffd660':'#79a9bb')
  let bat=point(0,-6,43);zone(3,bat,36)
  for(let j=0;j<5;j++)stroke([point(-19,-36+j*8,43),point(19,-36+j*8,43)],j===4?'#50faff':'#020d19',3.8)
  for(let i of [-1,1]){stroke([point(i*47,-23,28),point(i*47,32,28)],'#253445',5);stroke([point(i*46,22,29),point(i*46,34,29)],'#26ffff',3)}
  let cam=point(0,86,-17),[x,y]=cam;zone(2,cam,29)
  ellipse(x,y,29,25,'#0b1925',part===2?'#ffb94d':'#698faa',2);ellipse(x,y,21,20,'#03213b','#1ce7ec',2);ellipse(x,y,16,16,'#030f1f','#087a9b',3);glow(x-4,y-6,5,'#64edff')
  rotors.slice(2).forEach(motor)
  if(part===4||high){for(const [end,c,s] of [[[109,0,40],'#ff866a','X'],[[0,136,40],'#82fdc6','Y'],[[0,0,149],'#77caff','Z']]){let p=point(...end);stroke([point(0,0,40),p],c,2);glow(p[0],p[1],4,c);g.font='bold 16px Arial';g.fillStyle=c;g.fillText(s,p[0]+7,p[1]-5)}}
  if(part>0&&part<4){let q=loc.find(i=>i[0]===part);if(q)ellipse((q[1]-cx)/k,(q[2]-cy)/k,q[3]/k,q[3]/k,'','#ffe593',2)}
 }
 new ResizeObserver(render).observe(canvas)
 new IntersectionObserver(([x])=>{visible=x.isIntersecting;render()}).observe(canvas)
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,angle,tilt];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag){angle=drag[2]+(e.clientX-drag[0])*.009;tilt=Math.max(.22,Math.min(1.34,drag[3]+(e.clientY-drag[1])*.007));render()}}
 canvas.onpointercancel=()=>drag=null
 canvas.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){let r=canvas.getBoundingClientRect();let t=loc.find(v=>Math.hypot(e.clientX-r.left-v[1],e.clientY-r.top-v[2])<v[3]);select(t?.[0]||0)}drag=null}
 function loop(now){if(visible&&!document.hidden&&now-clock>40&&motion&&!reduce){phase+=.49;clock=now;render()}requestAnimationFrame(loop)}requestAnimationFrame(loop)
 return {view(n){if(!n){angle=.48;tilt=.54;zoom=1}else zoom=Math.max(.6,Math.min(2.7,zoom*n));render()},part(n){part=n;high=n===4;render()},play(x){motion=x},frame(rows,i){trace=rows;frame=rows?{...rows[i],i}:null;render()}}
}
