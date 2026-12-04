import {describe,it,expect} from 'vitest';
import {defaults,campaign,simulate,trajectories,methods,optimizeMPC,replication,robustnessSuite} from './engine';
const quick={...defaults,horizon:3,dt:.04,mpcNp:8,mpcIterations:3};
describe('Omega 3 numerical contract',()=>{
 for(const trajectory of trajectories){
  it('finite '+trajectory,()=>{
   const c=campaign({...quick,trajectory});
   expect(c).toHaveLength(6);
   for(const r of c)expect(Number.isFinite(r.metrics.rmse)).toBe(true);
  });
 }
 it('rejects invalid physics',()=>expect(()=>simulate({...quick,mass:0},'PID')).toThrow());
 it('supports PID and MPC',()=>{for(const m of methods)expect(Number.isFinite(simulate(quick,m).metrics.rmse)).toBe(true)});
 it('repeats deterministic controllers',()=>{for(const m of methods)expect(replication(quick,m).same).toBe(true)});
 it('seeded MPC optimization is reproducible',()=>expect(optimizeMPC(quick,{rounds:1,budget:2,seed:42})).toEqual(optimizeMPC(quick,{rounds:1,budget:2,seed:42})));
 it('runs declared robustness suite',()=>expect(robustnessSuite(quick,'MPC')).toHaveLength(6));
});