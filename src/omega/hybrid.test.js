import {describe,it,expect} from 'vitest';
import {AGENTS,makePrompt,evidenceSummary} from './hybrid';

describe('Omega 4 manual four-agent workflow',()=>{
 it('keeps the required agent order',()=>{
  expect(AGENTS.map(x=>x.name)).toEqual(['ATLAS','ORION','VECTRA','HERMES']);
 });
 it('passes only completed prior handoffs into the next prompt',()=>{
  const prompt=makePrompt(2,{problem:'UAV tracking',journal:'IEEE Access'},['ATLAS response','ORION response','not yet'],null);
  expect(prompt).toContain('ATLAS response');
  expect(prompt).toContain('ORION response');
  expect(prompt).not.toContain('not yet');
 });
 it('includes computed evidence and scientific scope in the handoff',()=>{
  const record={title:'Test',problem:'UAV tracking',journal:'IEEE Access',cycle:{
   parameters:{mass:2.4},baseline:[{method:'PID',metrics:{rmse:.5}}],optimized:{parameters:{mpcNp:20},metrics:{rmse:.4}},
   checks:{finiteMetrics:true},sensitivity:[],limitations:['simulation only']
  }};
  const evidence=evidenceSummary(record,null);
  const prompt=makePrompt(3,{problem:record.problem,journal:record.journal},['a','b','c'],evidence);
  expect(prompt).toContain('0.4');
  expect(prompt).toContain('simulation only');
  expect(prompt).toContain('HERMES');
 });
 it('distinguishes MPC tuning from PID optimizer benchmarks',()=>{const prompt=makePrompt(1,{},['ATLAS'],null);expect(prompt).toContain('finite-horizon constrained MPC');expect(prompt).toContain('Random Search, PSO, DE, GA');expect(prompt).toContain('tunes PID gains');});
 it('rejects unknown agent stages',()=>expect(()=>makePrompt(4,{},[],null)).toThrow('Unknown stage'));
});
