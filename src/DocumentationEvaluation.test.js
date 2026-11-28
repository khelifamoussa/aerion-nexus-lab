import {describe,it,expect} from 'vitest'
import {parseEvaluation,summarize} from './DocumentationEvaluation'
const h='document_id,workflow,completed_items,required_items,verified_refs,total_refs,supported_claims,total_claims,unsupported_claims,documented_repro,required_repro\n'
describe('documentation evaluation',()=>{
 it('computes percentages and sample standard deviation from entered counts',()=>{
  const rows=parseEvaluation(h+'A,manual,5,10,2,4,3,5,1,4,8\nB,manual,10,10,4,4,4,5,1,8,8')
  expect(rows[0].metrics.DCI).toBe(50)
  expect(rows[0].metrics.UCR).toBe(20)
  expect(summarize(rows)[0].metrics.DCI.mean).toBe(75)
  expect(summarize(rows)[0].metrics.DCI.sd).toBeCloseTo(35.3553)
 })
 it('reports zero denominator and missing groups as unavailable',()=>{
  const rows=parseEvaluation(h+'A,manual,0,0,0,0,0,0,0,0,0')
  expect(rows[0].metrics.DCI).toBeNull()
  expect(summarize(rows)[1].metrics.DCI.mean).toBeNull()
 })
 it('rejects inconsistent or duplicate records',()=>{
  expect(()=>parseEvaluation(h+'A,manual,11,10,2,4,3,5,1,4,8')).toThrow()
  expect(()=>parseEvaluation(h+'A,manual,5,10,2,4,4,5,2,4,8')).toThrow()
  expect(()=>parseEvaluation(h+'A,manual,5,10,2,4,3,5,1,4,8\nA,manual,5,10,2,4,3,5,1,4,8')).toThrow()
 })
})
