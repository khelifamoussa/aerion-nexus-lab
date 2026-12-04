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
});