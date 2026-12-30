export const VERSION='omega-5.0.0';
export const defaults={
 mass:2.4,drag:.18,lag:.12,horizon:20,dt:.02,kp:5.5,kd:3.9,ki:.35,trajectory:'circle',
 disturbanceType:'gust',disturbanceAmplitude:4,disturbanceDirection:0,noiseSigma:.02,forceLimit:30,
 mpcNp:20,mpcQpos:12,mpcQvel:2,mpcR:.08,mpcIterations:10,uncertaintyPct:10
};
export const methods=['PD','PID','PID-FF','MPC'];
export const trajectories=['hover','circle','helix','figure8'];
export const disturbances=['none','constant','step','sinusoidal','gust','random'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function reference(t,type){
 const w=.32;
 if(type==='hover')return [[1,1,1],[0,0,0],[0,0,0]];
 if(type==='helix')return [[Math.cos(w*t),Math.sin(w*t),.08*t],[-w*Math.sin(w*t),w*Math.cos(w*t),.08],[-w*w*Math.cos(w*t),-w*w*Math.sin(w*t),0]];
 if(type==='figure8')return [[Math.sin(w*t),.5*Math.sin(2*w*t),1],[w*Math.cos(w*t),w*Math.cos(2*w*t),0],[-w*w*Math.sin(w*t),-2*w*w*Math.sin(2*w*t),0]];
 return [[Math.cos(w*t),Math.sin(w*t),1],[-w*Math.sin(w*t),w*Math.cos(w*t),0],[-w*w*Math.cos(w*t),-w*w*Math.sin(w*t),0]];
}
// Discrete uniform samples centred at zero, with variance approximately one.
export function hashNoise(seed,i,j){
 let x=(seed+374761393*i+668265263*j)>>>0;x=Math.imul(x^(x>>>13),1274126177);x^=x>>>16;return (((x>>>0)+.5)/4294967296-.5)*Math.sqrt(12);
}
export function disturbanceVector(p,t,i){
 const a=Math.max(0,Number(p.disturbanceAmplitude)||0),type=p.disturbanceType||'none',dir=(Number(p.disturbanceDirection)||0)*Math.PI/180;
 let mag=0;
 if(type==='constant')mag=a;
 else if(type==='step')mag=t>=p.horizon*.25?a:0;
 else if(type==='sinusoidal')mag=a*Math.sin(.8*t);
 else if(type==='gust')mag=a*(.65*Math.sin(.7*t)+.25*Math.sin(2.1*t)+.1*Math.sin(4.7*t));
 else if(type==='random')mag=a*hashNoise(p.disturbanceSeed??0,i,0)/Math.sqrt(3);
 return [mag*Math.cos(dir),mag*Math.sin(dir),0];
}
function validate(p,method){
 for(const k of ['mass','drag','lag','horizon','dt','kp','kd','ki','disturbanceAmplitude','noiseSigma','forceLimit','mpcNp','mpcQpos','mpcQvel','mpcR','mpcIterations','uncertaintyPct'])
  if(!Number.isFinite(Number(p[k]))||Number(p[k])<0)throw Error('Invalid '+k);
 if(p.mass<.1||p.lag<.02||p.dt<=0||p.dt>p.lag/2||p.horizon<1||p.horizon>60||p.horizon/p.dt>30000||!methods.includes(method)||!trajectories.includes(p.trajectory)||!disturbances.includes(p.disturbanceType))throw Error('Outside supported numerical contract');
 if(p.mpcNp<3||p.mpcNp>60||p.mpcIterations<2||p.mpcIterations>30)throw Error('MPC horizon/iterations outside supported range');
}
function matVec(A,x){return A.map(r=>r.reduce((s,v,j)=>s+v*x[j],0))}
function ATvec(A,x){return A[0].map((_,j)=>A.reduce((s,r,i)=>s+r[j]*x[i],0))}
function predictiveControl1D(state,t,p,axis){
 const dt=p.dt,m=p.mass,c=p.drag,tau=p.lag,N=Math.round(p.mpcNp),lim=p.forceLimit;
 const A=[[1,dt,0],[0,1-c*dt/m,dt/m],[0,0,1-dt/tau]],B=[0,0,dt/tau];
 let U=Array(N).fill(0),alpha=.08/Math.max(.2,p.mpcR);
 for(let iter=0;iter<p.mpcIterations;iter++){
  const X=[state.slice()];
  for(let k=0;k<N;k++){const ax=matVec(A,X[k]);X.push(ax.map((v,j)=>v+B[j]*U[k]));}
  let lambda=[0,0,0],grad=Array(N).fill(0);
  for(let k=N-1;k>=0;k--){
   const [rr,rv]=reference(t+(k+1)*dt,p.trajectory),e=[X[k+1][0]-rr[axis],X[k+1][1]-rv[axis],0];
   const terminal=k===N-1?2:1;
   lambda=[2*terminal*p.mpcQpos*e[0]+lambda[0],2*terminal*p.mpcQvel*e[1]+lambda[1],lambda[2]];
   grad[k]=2*p.mpcR*U[k]+B.reduce((s,v,j)=>s+v*lambda[j],0);
   lambda=ATvec(A,lambda);
  }
  U=U.map((u,k)=>clamp(u-alpha*grad[k],-lim,lim));
 }
 return U[0];
}
export function simulate(p,method,scenario='configured',seed=42,integrationSubsteps=1,nominal=p){
 validate(p,method);
 if(!Number.isInteger(integrationSubsteps)||integrationSubsteps<1||integrationSubsteps>8)throw Error('Invalid integrationSubsteps');
 const n=Math.ceil(p.horizon/p.dt),h=p.horizon/n;
 const q={...p,dt:h,seed,disturbanceSeed:(seed^0x705c31)>>>0};
 const model={...nominal,dt:h},integral=[0,0,0],estimatedForce=[0,0,0];
 let s=Array(9).fill(0),rows=[],sq=0,abs=0,ise=0,effort=0,max=0,peakForce=0;
 const controlAt=(state,t,i)=>{
  const [r,rv,ra]=reference(t,q.trajectory),u=Array(3).fill(0);
  for(let j=0;j<3;j++){
   const np=scenario==='noise'?q.noiseSigma*hashNoise(seed,i,j):0;
   const nv=scenario==='noise'?q.noiseSigma*.5*hashNoise(seed+17,i,j):0;
   const ep=r[j]-(state[j]+np),ev=rv[j]-(state[j+3]+nv);
   let cmd;
   if(method==='PD')cmd=model.kp*ep+model.kd*ev;
   else if(method==='PID')cmd=model.kp*ep+model.kd*ev+model.ki*integral[j];
   else if(method==='PID-FF')cmd=model.kp*ep+model.kd*ev+model.ki*integral[j]+model.mass*ra[j]+model.drag*rv[j];
   else cmd=predictiveControl1D([state[j]+np,state[j+3]+nv,estimatedForce[j]],t,model,j);
   u[j]=clamp(cmd,-model.forceLimit,model.forceLimit);
   integral[j]=clamp(integral[j]+h*ep,-20,20);
   estimatedForce[j]+=(u[j]-estimatedForce[j])*(-Math.expm1(-h/model.lag));
  }
  return u;
 };
 const plantDerivative=(state,t,i,u)=>{
  const dist=scenario==='nominal'?[0,0,0]:disturbanceVector(q,t,i);
  const d=Array(9).fill(0);
  for(let j=0;j<3;j++){
   d[j]=state[j+3];
   d[j+3]=(state[j+6]+dist[j]-q.drag*state[j+3])/q.mass;
   d[j+6]=(u[j]-state[j+6])/q.lag;

  }
  return d;
 };
 const plus=(x,k,a)=>x.map((v,j)=>v+a*k[j]);
 for(let i=0;i<=n;i++){
  const t=i*h,[r]=reference(t,q.trajectory),e=Math.hypot(...r.map((v,j)=>v-s[j])),f2=s.slice(6,9).reduce((a,v)=>a+v*v,0),w=(i===0||i===n)?.5:1;
  sq+=w*e*e*h;abs+=w*e*h;ise+=w*e*e*h;effort+=w*f2*h;max=Math.max(max,e);peakForce=Math.max(peakForce,Math.sqrt(f2));
  const dist=scenario==='nominal'?[0,0,0]:disturbanceVector(q,t,i);
  rows.push({t,r,x:s.slice(0,3),force:s.slice(6,9),error:e,disturbance:dist});
  if(i===n)break;
  const u=controlAt(s,t,i),hs=h/integrationSubsteps;
  for(let sub=0;sub<integrationSubsteps;sub++){
   const ts=t+sub*hs;
   const a=plantDerivative(s,ts,i,u);
   const b=plantDerivative(plus(s,a,hs/2),ts+hs/2,i,u);
   const c=plantDerivative(plus(s,b,hs/2),ts+hs/2,i,u);
   const d=plantDerivative(plus(s,c,hs),ts+hs,i,u);
   s=s.map((v,j)=>v+hs*(a[j]+2*b[j]+2*c[j]+d[j])/6);
   if(!s.every(Number.isFinite)||Math.max(...s.map(Math.abs))>1e8)throw Error('Numerical divergence');
  }
 }
 return {method,scenario,parameters:{...q,integrationSubsteps},metrics:{rmse:Math.sqrt(sq/q.horizon),mae:abs/q.horizon,iae:abs,ise,max,effort,peakForce},rows};
}
export function campaign(p){
 const scenarios=['nominal','configured','noise'];
 return ['PID','MPC'].flatMap(method=>scenarios.map(scenario=>simulate(p,method,scenario,42)));
}
export function optimizeMPC(p,{rounds=2,budget=8,seed=42}={}){
 if(!Number.isInteger(rounds)||rounds<1||rounds>4||!Number.isInteger(budget)||budget<2||budget>16)throw Error('Invalid optimization budget');
 let state=seed>>>0;const rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
 let current={...p},history=[];
 for(let r=0;r<rounds;r++){
  const candidates=[];
  for(let i=0;i<budget;i++){
   const q=i===0?{...current}:{...current,
    mpcQpos:clamp(current.mpcQpos*(.55+.9*rand()),1,40),
    mpcQvel:clamp(current.mpcQvel*(.55+.9*rand()),.1,12),
    mpcR:clamp(current.mpcR*(.55+.9*rand()),.01,1),
    mpcNp:Math.round(clamp(current.mpcNp+(rand()-.5)*10,5,40))
   };
   try{const sim=simulate(q,'MPC','configured',seed);const objective=sim.metrics.rmse+.0002*sim.metrics.effort;candidates.push({parameters:q,rmse:sim.metrics.rmse,effort:sim.metrics.effort,objective})}
   catch(e){candidates.push({parameters:q,error:e.message,objective:Infinity})}
  }
  candidates.sort((a,b)=>a.objective-b.objective);const best=candidates.find(x=>Number.isFinite(x.objective));if(!best)throw Error('All MPC candidates failed');
  current={...best.parameters};history.push({round:r+1,ranked:candidates});
 }
 return {parameters:current,history};
}
export function robustnessSuite(p,method='MPC'){
 const u=Math.max(0,Math.min(.5,p.uncertaintyPct/100));
 const cases=[
  {name:'nominal',p:{...p,disturbanceType:'none',noiseSigma:0},scenario:'nominal'},
  {name:'constant disturbance',p:{...p,disturbanceType:'constant'},scenario:'configured'},
  {name:'gust disturbance',p:{...p,disturbanceType:'gust'},scenario:'configured'},
  {name:'measurement noise',p:{...p,disturbanceType:'gust'},scenario:'noise'},
  {name:'parameter uncertainty +',p:{...p,mass:p.mass*(1+u),drag:p.drag*(1+u),lag:p.lag*(1+u)},scenario:'configured'},
  {name:'parameter uncertainty -',p:{...p,mass:p.mass*(1-u),drag:Math.max(0,p.drag*(1-u)),lag:Math.max(.02,p.lag*(1-u))},scenario:'configured'}
 ];
 return cases.map((c,i)=>({...c,result:simulate(c.p,method,c.scenario,100+i,1,p)}));
}
export function replication(p,method,seed=42){const r=simulate(p,method,'configured',seed),again=simulate(p,method,'configured',seed);return {same:JSON.stringify(r)===JSON.stringify(again),method:'deterministic repeat; not independent external validation',rmse:r.metrics.rmse};}
