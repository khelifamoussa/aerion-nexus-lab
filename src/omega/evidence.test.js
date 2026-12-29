import {describe,it,expect} from 'vitest'
import {hashNoise,defaults,simulate} from './engine'
import {researchCycle} from './suite'
import {profiles} from './registry'
describe('Numerical evidence and source boundaries',()=>{
 it('centres and normalizes seeded sensor noise',()=>{
  const xs=Array.from({length:100000},(_,i)=>hashNoise(778,i,0))
  const mu=xs.reduce((s,x)=>s+x,0)/xs.length
  const sd=Math.sqrt(xs.reduce((s,x)=>s+(x-mu)**2,0)/xs.length)
  expect(Math.abs(mu)).toBeLessThan(.02)
  expect(Math.abs(sd-1)).toBeLessThan(.02)
 })
 it('records distinct random forcing while keeping comparison cases paired',()=>{
  const p={...defaults,horizon:2,disturbanceType:'random'}
  const forcing=(m,s)=>simulate(p,m,'configured',s).rows.map(row=>row.disturbance)
  expect(forcing('PID',321)).toEqual(forcing('MPC',321))
  expect(forcing('PID',321)).not.toEqual(forcing('PID',322))
  const cycle=researchCycle(p,{rounds:1,budget:2})
  expect(cycle.checks).not.toHaveProperty('trackingBenefit')
  expect(cycle.evidenceStatus).toBe('PENDING_EXTERNAL_REVIEW')
 })
 it('keeps distinct journal profiles',()=>expect(new Set(profiles.map(p=>p.id)).size).toBe(7))
})
