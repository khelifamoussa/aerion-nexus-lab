import {simulate,methods,trajectories} from './engine';
export const OPTIMIZERS=['Random Search','PSO','DE','GA'];
const keys=['kp','kd','ki'];
export function optimize(p,algorithm,{seed=42,budget=48,population=8}={}){
 if(!OPTIMIZERS.includes(algorithm)||!Number.isInteger(budget)||budget<8||budget>96||population!==8||!Number.isInteger(seed))throw Error('Invalid optimizer contract');
 let state=seed>>>0;const rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
 const bounds=keys.map(k=>[0,Math.max(k==='ki'?1:2,p[k]*2)]),clip=(v,j)=>Math.max(bounds[j][0],Math.min(bounds[j][1],v)),sample=()=>bounds.map(([a,b])=>a+(b-a)*rand());
 const history=[],evaluations=[];let best=null;
 const evaluate=x=>{const q={...p,...Object.fromEntries(keys.map((k,j)=>[k,x[j]]))};let row;try{const r=simulate(q,'PID','configured',seed);row={x:[...x],parameters:q,rmse:r.metrics.rmse,effort:r.metrics.effort,objective:r.metrics.rmse+.0002*r.metrics.effort}}catch(e){row={x:[...x],parameters:q,objective:null,error:e.message}};evaluations.push(row);if(row.objective!==null&&(!best||row.objective<best.objective))best=row;history.push({evaluation:evaluations.length,best:best?.objective??null});return row};
 const cost=x=>x?.objective??Infinity;const init=Array.from({length:population},(_,i)=>i===0?keys.map(k=>p[k]):sample());
 let pop=init.map(evaluate),personal=pop.slice(),velocity=init.map(()=>keys.map(()=>0));
 const pick=()=>{const a=pop[Math.floor(rand()*population)],b=pop[Math.floor(rand()*population)];return cost(a)<=cost(b)?a:b};
 while(evaluations.length<budget){const old=pop.slice();for(let i=0;i<population&&evaluations.length<budget;i++){let x;
 if(algorithm==='Random Search')x=sample();
 else if(algorithm==='PSO'){velocity[i]=velocity[i].map((v,j)=>.65*v+1.4*rand()*(personal[i].x[j]-old[i].x[j])+1.4*rand()*((best||personal[i]).x[j]-old[i].x[j]));x=old[i].x.map((v,j)=>clip(v+velocity[i][j],j));}
 else if(algorithm==='DE'){const ids=[];while(ids.length<3){const k=Math.floor(rand()*population);if(k!==i&&!ids.includes(k))ids.push(k)}const [a,b,c]=ids.map(k=>old[k].x),forced=Math.floor(rand()*3);x=old[i].x.map((v,j)=>rand()<.9||j===forced?clip(a[j]+.7*(b[j]-c[j]),j):v);}
 else {const a=pick().x,b=pick().x;x=a.map((v,j)=>{const alpha=rand();return clip(alpha*v+(1-alpha)*b[j]+(rand()<.2?(rand()-.5)*.2*bounds[j][1]:0),j)});}
 const r=evaluate(x);if(algorithm==='PSO'){pop[i]=r;if(cost(r)<cost(personal[i]))personal[i]=r}else if(cost(r)<cost(old[i]))pop[i]=r;
 }}if(!best)throw Error('All evaluations failed');return {algorithm,seed,budget,bounds,history,evaluations,best};
}
export function compareOptimizers(p,{algorithms=OPTIMIZERS,budget=48,seeds=[42,43,44]}={}){
 if(!algorithms.length||new Set(algorithms).size!==algorithms.length||algorithms.some(a=>!OPTIMIZERS.includes(a))||!seeds.length||seeds.length>5)throw Error('Invalid comparison configuration');
 const groups=algorithms.map(algorithm=>{const runs=seeds.map(seed=>optimize(p,algorithm,{seed,budget}));const bestRun=runs.reduce((a,b)=>a.best.objective<=b.best.objective?a:b);const objectives=runs.map(r=>r.best.objective),mean=objectives.reduce((s,v)=>s+v,0)/objectives.length;const sd=objectives.length>1?Math.sqrt(objectives.reduce((s,v)=>s+(v-mean)**2,0)/(objectives.length-1)):null;const trace=simulate(bestRun.best.parameters,'PID','configured',bestRun.seed);for(const run of runs)run.heldOut=trajectories.filter(t=>t!==p.trajectory).map((trajectory,i)=>{const seed=50000+i,q={...p,trajectory};return {trajectory,seed,baseline:simulate(q,'PID','configured',seed).metrics.rmse,optimized:simulate({...run.best.parameters,trajectory},'PID','configured',seed).metrics.rmse}});const heldOut=bestRun.heldOut;return {algorithm,runs,bestRun,mean,sd,trace,heldOut}});
 return {groups,budget,seeds,objective:'RMSE + 0.0002 × integral force squared',limits:'Identical nominal model and parameter bounds; held-out trajectories are not independent real-world validation. Best-seed traces are illustrative; compare repeated-run statistics.'};
}
