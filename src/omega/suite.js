import {VERSION,simulate,campaign,optimizeMPC,robustnessSuite,replication,defaults} from './engine';
export const SUITE_VERSION='5.0.0';
export function percentageImprovement(baseline,candidate){
 if(!Number.isFinite(baseline)||!Number.isFinite(candidate))return null;
 if(baseline===0)return candidate===0?0:null;
 return 100*(baseline-candidate)/baseline;
}
export function evaluateValidation(checks){
 const values=Object.values(checks||{});
 const score=values.length?Math.round(100*values.filter(Boolean).length/values.length):0;
 const status=values.length&&values.every(Boolean)?'PASS':score>=60?'PARTIAL':'FAIL';
 return {score,status,publicationUnlocked:status==='PASS'};
}
export function researchCycle(p,{rounds=2,budget=8,seed=42}={}){
 const baseline=simulate(p,'PID','configured',seed);
 const initialMPC=simulate(p,'MPC','configured',seed);
 const search=optimizeMPC(p,{rounds,budget,seed});
 const optimized=simulate(search.parameters,'MPC','configured',seed);
 const robustness=robustnessSuite(search.parameters,'MPC');
 const pidRobustness=robustnessSuite(p,'PID');
 const repeat=replication(search.parameters,'MPC',seed);
 const fine=simulate(search.parameters,'MPC','configured',seed,2);
 const tol=Math.max(1e-4,.01*fine.metrics.rmse);
 const scenarioPass=robustness.length===6&&pidRobustness.length===6&&[...pidRobustness,...robustness].every(x=>Number.isFinite(x.result.metrics.rmse)&&Number.isFinite(x.result.metrics.effort));
 const improvement={
  rmsePct:percentageImprovement(baseline.metrics.rmse,optimized.metrics.rmse),
  effortPct:percentageImprovement(baseline.metrics.effort,optimized.metrics.effort),
  peakForcePct:percentageImprovement(baseline.metrics.peakForce,optimized.metrics.peakForce)
 };
 const baselineObjective=baseline.metrics.rmse+.0002*baseline.metrics.effort;
 const optimizedObjective=optimized.metrics.rmse+.0002*optimized.metrics.effort;
 const performance={
  baselineObjective,optimizedObjective,
  trackingBenefit:optimized.metrics.rmse<baseline.metrics.rmse,
  compositeBenefit:optimizedObjective<baselineObjective,
  verdict:optimized.metrics.rmse<baseline.metrics.rmse&&optimizedObjective<baselineObjective?'IMPROVED':'DEGRADED'
 };
 const stepRefinement=Math.abs(optimized.metrics.rmse-fine.metrics.rmse)<=tol;
 const finiteMetrics=[baseline,initialMPC,optimized,fine,...pidRobustness.map(x=>x.result),...robustness.map(x=>x.result)].every(x=>Object.values(x.metrics).every(Number.isFinite));
 const checks={
  deterministicRepeat:repeat.same,
  stepRefinement,
  robustnessComplete:scenarioPass,
  finiteMetrics
 };
 const validation=evaluateValidation(checks);
 const validationScore=validation.score;
 const validationStatus=validation.status;
 const sensitivity=robustness.filter(x=>x.name.startsWith('parameter uncertainty')).map((x,i)=>({massFactor:i===0?1+Math.min(.5,p.uncertaintyPct/100):1-Math.min(.5,p.uncertaintyPct/100),dragFactor:i===0?1+Math.min(.5,p.uncertaintyPct/100):1-Math.min(.5,p.uncertaintyPct/100),rmse:x.result.metrics.rmse}));
 const limitations=[
  'The shared exploratory cost prices 50 N²s of applied squared-force integral as 0.01 m RMSE. This design preference is not a measured energy conversion. Report the two components separately.',
  '3D translational UAV research model only; no attitude, rotor, motor electromagnetic or real-flight model.',
  'Crosswind is represented as an external equivalent force unless the user supplies an aerodynamic conversion model.',
  'The predictive controller solves a finite-horizon quadratic tracking problem with projected box-constrained commands; it is not a nonlinear 6-DOF MPC.',
  'Numerical validation is internal to this implementation and does not replace experimental or external replication.',
  'Novelty and literature claims require verified primary sources and human scientific review.'
 ];
 return {
  version:SUITE_VERSION,engine:VERSION,model:'translational-3d-v2',seedManifest:{tuning:seed,repeat:seed,configured:seed,robustness:robustness.map(x=>({scenario:x.name,seed:x.result.parameters.seed,disturbance:x.result.parameters.disturbanceSeed})),disturbance:optimized.parameters.disturbanceSeed},evidenceStatus:'PENDING_EXTERNAL_REVIEW',parameters:p,baseline:[baseline,initialMPC],optimized,history:search.history,
  robustness,pidRobustness,checks,validationScore,validationStatus,improvement,performance,
  alternateRMSE:repeat.rmse,fineRMSE:fine.metrics.rmse,sensitivity,limitations,
  next:[{kind:'challenge',description:'Increase repeated-run and uncertainty budgets before publication-grade claims'},{kind:'extend',description:'Add validated aerodynamics or 6-DOF attitude dynamics only as a separate supported model'}]
 };
}
export function agentPipeline(record){
 const c=record.cycle,p=c.parameters;
 const atlas={name:'ATLAS',status:'NEEDS_SOURCES',summary:'Problem bounded to a 3D translational UAV research model with explicit disturbance, controller and measurable KPIs.',evidence:['Research problem','Model scope','RMSE','IAE','ISE','control effort']};
 const orion={name:'ORION',status:'NEEDS_REVIEW',summary:'Plant, disturbance and finite-horizon predictive-control parameters are frozen and optimized with deterministic seeded search.',evidence:['m='+p.mass,'drag='+p.drag,'lag='+p.lag,'Np='+p.mpcNp,'Qp='+p.mpcQpos,'Qv='+p.mpcQvel,'R='+p.mpcR]};
 const vectra={name:'VECTRA',status:c.checks.finiteMetrics&&c.checks.robustnessComplete?'COMPUTED':'INCOMPLETE',summary:'PID baseline and optimized MPC are evaluated under identical nominal, disturbance, noise and parameter-uncertainty scenarios.',evidence:c.robustness.map(x=>x.name)};
 const validator={name:'VALIDATOR',status:c.validationStatus,summary:'Internal numerical checks check deterministic repeatability, plant-integration refinement at fixed controller sampling, finite metrics and robustness coverage.',evidence:Object.entries(c.checks).map(([k,v])=>k+': '+(v?'PASS':'FAIL'))};
 const hermes={name:'HERMES',status:c.validationStatus==='PASS'?'DRAFT':'LOCKED',summary:c.validationStatus==='PASS'?'Structured manuscript generation unlocked; all claims must remain linked to computed evidence.':'Publication generation locked until validator passes.',evidence:['No fabricated references','No real-flight claim','Human review required']};
 return [atlas,orion,vectra,validator,hermes];
}
export function draftReport(record){
 const {title,problem,journal,cycle:c}=record,b=c.baseline[0],m=c.optimized;
 const pct=v=>Number.isFinite(v)?v.toFixed(2):'undefined';
 const scenarios=c.robustness.map(x=>x.name+': RMSE '+x.result.metrics.rmse.toFixed(6)+' m; effort '+x.result.metrics.effort.toFixed(4)+' N²s');
 return ['# '+title,'Target journal: '+journal+' (official template not verified)',
 '## Abstract',
 'This numerical study evaluates a bounded 3D translational UAV model under external equivalent-force disturbances. A PID baseline is compared with a finite-horizon predictive controller whose tuning parameters are optimized by a seeded bounded search. Baseline RMSE is '+b.metrics.rmse.toFixed(6)+' m and optimized predictive-control RMSE is '+m.metrics.rmse.toFixed(6)+' m. Results are simulated and do not constitute real-flight validation.',
 '## 1. Research question',problem,
 '## 2. Mathematical model',
 'dp/dt = v (1)','m dv/dt = f + d − c v (2)','τ df/dt = u − f (3)','e = r − p (4)',
 'J_MPC = Σ[(p−r)^T Qp (p−r) + (v−vref)^T Qv (v−vref) + u^T R u] (5)',
 'u is box-constrained by |u| ≤ Fmax and solved over a finite prediction horizon using projected iterative optimization. (6)',
 'RMSE = √[(1/T)∫||e||²dt] (7)','E_u = ∫||f||²dt (8)',
 '## 3. Method',
 'Four-agent workflow: ATLAS → ORION → VECTRA → HERMES. The separate local VALIDATOR checks the computed record before manuscript release. The same plant, trajectory and evaluation window are used for baseline and proposed control.',
 '## 4. Results',
 'PID baseline: RMSE '+b.metrics.rmse.toFixed(6)+' m; effort '+b.metrics.effort.toFixed(4)+' N²s.',
 'Optimized MPC: RMSE '+m.metrics.rmse.toFixed(6)+' m; effort '+m.metrics.effort.toFixed(4)+' N²s.',
 'RMSE change relative to PID: '+pct(c.improvement.rmsePct)+'% ('+(c.improvement.rmsePct==null?'UNDEFINED':c.improvement.rmsePct===0?'UNCHANGED':c.improvement.rmsePct>0?'IMPROVEMENT':'DEGRADATION')+'). Control-effort change relative to PID: '+pct(c.improvement.effortPct)+'%.',
 'Composite objective: PID '+c.performance.baselineObjective.toFixed(6)+' vs optimized MPC '+c.performance.optimizedObjective.toFixed(6)+' — '+c.performance.verdict+'.',
 ...scenarios,
 '## 5. Validation','Step-refinement holds the MPC sampling interval and prediction horizon fixed while halving only the plant integration step.',
 ...Object.entries(c.checks).map(([k,v])=>k+': '+(v?'PASS':'FAIL')),
 'Validation status: '+c.validationStatus+' ('+c.validationScore+'/100).',
 '## 6. Limitations',...c.limitations,
 '## 7. Conclusion',
 c.validationStatus==='PASS'?'The configured numerical evidence passed the internal numerical checks and is ready for human scientific review, not automatic journal submission.':'The manuscript remains a draft because one or more validation gates failed.',
 '## References','No verified references attached. Retrieve and inspect primary literature before submission.'].join('\n\n');
}
