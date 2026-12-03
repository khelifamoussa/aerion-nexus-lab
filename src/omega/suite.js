import {simulate,campaign,tournament,reference,methods,defaults} from './engine';
export const SUITE_VERSION='2.0.0';
export function independentMidpoint(p,method){
 const n=Math.ceil(p.horizon/(p.dt/4)),h=p.horizon/n;let y=Array(12).fill(0),sum=0;
 if(n>120000)throw Error('Independent integration budget exceeded');
 function rhs(t,z){const [r,v,a]=reference(t,p.trajectory);const out=Array(12).fill(0);
 for(let j=0;j<3;j++){const e=r[j]-z[j],u=p.kp*e+p.kd*(v[j]-z[j+3])+(method==='PD'?0:p.ki*z[j+9])+(method==='PID-FF'?p.mass*a[j]+p.drag*v[j]:0);
 out[j]=z[j+3];out[j+3]=(z[j+6]-p.drag*z[j+3])/p.mass;out[j+6]=(u-z[j+6])/p.lag;out[j+9]=e;}return out}
 for(let i=0;i<=n;i++){const t=i*h,[r]=reference(t,p.trajectory);sum+=(i===0||i===n?.5:1)*r.reduce((s,x,j)=>s+(x-y[j])**2,0)*h;if(i===n)break;const a=rhs(t,y),b=rhs(t+h/2,y.map((x,j)=>x+h*a[j]/2));y=y.map((x,j)=>x+h*b[j]);if(!y.every(Number.isFinite))throw Error('Midpoint divergence')}
 return Math.sqrt(sum/p.horizon);
}
export function researchCycle(p,{rounds=2,budget=8,seed=42}={}){
 if(!Number.isInteger(rounds)||rounds<1||rounds>4||!Number.isInteger(budget)||budget<2||budget>12)throw Error('Invalid research budget');
 const baseline=campaign(p),history=[];let current={...p};
 for(let i=0;i<rounds;i++){const search=tournament(current,seed+i,budget),winner=search.ranked.find(x=>Number.isFinite(x.objective));if(!winner)throw Error('All candidates failed');history.push({round:i+1,...search});current={...winner.parameters};}
 const optimized=simulate(current,'PID'),fine=simulate({...current,dt:current.dt/2},'PID'),mid=independentMidpoint(current,'PID');
 const tolerance=Math.max(1e-4,.01*fine.metrics.rmse),checks={stepRefinement:Math.abs(optimized.metrics.rmse-fine.metrics.rmse)<=tolerance,alternateSolver:Math.abs(mid-fine.metrics.rmse)<=tolerance,baselineStepRefinement:baseline.every(x=>x.check.pass)};
 const sensitivity=[.8,1,1.2].flatMap(m=>[.8,1.2].map(c=>{const q={...current,mass:current.mass*m,drag:current.drag*c};try{return {massFactor:m,dragFactor:c,rmse:simulate(q,'PID').metrics.rmse}}catch(e){return {massFactor:m,dragFactor:c,error:e.message}}}));
 return {version:SUITE_VERSION,parameters:p,baseline,optimized,history,checks,alternateRMSE:mid,fineRMSE:fine.metrics.rmse,sensitivity,limitations:['Nominal translational point mass; no attitude or flight validation','Same mathematical model, alternate numerical implementation; not external replication','Search evaluated on nominal trajectory; sensitivity is not a proof of robustness','Novelty and literature claims require external evidence'],next:[{kind:'improve',description:'Increase bounded search budget and compare on held-out conditions'},{kind:'challenge',description:'Test mass and drag uncertainty using declared limits'},{kind:'extend',description:'Evaluate a different supported trajectory without claiming generalization'}]};
}
export function draftReport(record){
 const {title,problem,journal,cycle:c}=record;
 return ['# '+title,'Target journal: '+journal+' (official template not verified)','## Abstract','Numerical study of a bounded three-dimensional translational point-mass model. The optimized PID RMSE is '+c.optimized.metrics.rmse.toFixed(6)+' m. No real-flight or novelty claim is established.','## 1. Research question',problem,'## 2. Mathematical model','dp/dt = v (1)','m dv/dt = f − cv (2)','τ df/dt = u − f (3)','e = r − p (4)','u = Kp e + Kd (dr/dt − v) + Ki ∫e dt (5)','## 3. Method','Fixed RK4; seeded parameter search; alternate midpoint solver; mass/drag sensitivity.','Workflow: specification → baseline → bounded search → alternate solver → sensitivity → review.','## 4. Results',...c.baseline.map(x=>x.method+': RMSE '+x.metrics.rmse.toFixed(6)+' m'),'Optimized PID: '+c.optimized.metrics.rmse.toFixed(6)+' m','Alternate midpoint RMSE: '+c.alternateRMSE.toFixed(6)+' m',...Object.entries(c.checks).map(([k,v])=>k+': '+(v?'pass':'fail')),'## 5. Limitations',...c.limitations,'## 6. Future work',...c.next.map(x=>x.description),'## References','No verified references attached. Do not submit this draft before literature and author review.'].join('\n\n');
}
