import {describe,it,expect} from 'vitest';
import {defaults} from './engine';
import {researchCycle,draftReport,agentPipeline,evaluateValidation,percentageImprovement} from './suite';
const quick={...defaults,horizon:3,dt:.04,mpcNp:8,mpcIterations:3};
describe('Omega 3 research suite',()=>{
 it('runs validated pipeline',()=>{
  const c=researchCycle(quick,{rounds:1,budget:2,seed:42});
  expect(c.history).toHaveLength(1);
  expect(c.robustness).toHaveLength(6);
  expect(c.validationStatus).toMatch(/PASS|PARTIAL|FAIL/);
  expect(c.optimized.method).toBe('MPC');
  const record={title:'Test',problem:'Bounded tracking',journal:'IEEE Access',cycle:c};
  expect(agentPipeline(record)).toHaveLength(5);
  expect(draftReport(record)).toContain('No verified references');
 });
 it('rejects unbounded execution',()=>expect(()=>researchCycle(quick,{rounds:100})).toThrow());
 it('preserves seeded optimization',()=>expect(researchCycle(quick,{rounds:1,budget:2,seed:42}).history).toEqual(researchCycle(quick,{rounds:1,budget:2,seed:42}).history));
}
 it('never unlocks publication when tracking or composite performance degrades',()=>{
  const result=evaluateValidation({deterministicRepeat:true,stepRefinement:true,robustnessComplete:true,finiteMetrics:true,trackingBenefit:false,compositeBenefit:false,publicationEvidence:false});
  expect(result).toEqual({score:57,status:'FAIL',publicationUnlocked:false});
 });
 it('requires every numerical gate to pass before manuscript unlock',()=>{
  expect(evaluateValidation({repeat:true,refinement:true,tracking:true}).publicationUnlocked).toBe(true);
  expect(evaluateValidation({repeat:true,refinement:true,tracking:false}).publicationUnlocked).toBe(false);
  expect(evaluateValidation({}).publicationUnlocked).toBe(false);
 });
 it('reports percentage improvement with the baseline as denominator',()=>{
  expect(percentageImprovement(.5,.25)).toBeCloseTo(50);
  expect(percentageImprovement(.5,.68)).toBeCloseTo(-36);
  expect(percentageImprovement(0,0)).toBe(0);
  expect(percentageImprovement(0,1)).toBeNull();
 });
});