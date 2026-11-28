import {useState} from 'react'
import {readStore,writeStore,uid,addEvidence} from './researchStore'
import {downloadArtifact} from './scienceEngine'

const KEY='aerion.documentationEvaluation.v1'
const headers=['document_id','workflow','completed_items','required_items','verified_refs','total_refs','supported_claims','total_claims','unsupported_claims','documented_repro','required_repro']
const metrics=[['DCI',2,3],['RAR',4,5],['ETI',6,7],['UCR',8,7],['RCI',9,10]]
const allowed=['manual','single-agent','four-agent','evidence-governed']
export function parseEvaluation(text){
 const lines=text.trim().split(/\r?\n/).filter(x=>x.trim())
 if(lines[0]?.trim()!==headers.join(','))throw Error('Use the exact CSV header in the template.')
 if(lines.length<2)throw Error('No evaluation records found.')
 const ids=new Set()
 return lines.slice(1).map((line,i)=>{
  const c=line.split(',').map(x=>x.trim())
  if(c.length!==headers.length||!c[0]||!allowed.includes(c[1]))throw Error('Invalid document ID or workflow at row '+(i+2))
  const id=c[1]+'|'+c[0];if(ids.has(id))throw Error('Duplicate document ID within workflow at row '+(i+2));ids.add(id)
  const n=c.slice(2).map(x=>x===''?NaN:Number(x))
  if(n.some(x=>!Number.isSafeInteger(x)||x<0))throw Error('Counts must be nonnegative integers at row '+(i+2))
  const r=[c[0],c[1],...n]
  if(metrics.some(([,a,b])=>r[a]>r[b])||r[6]+r[8]>r[7])throw Error('Inconsistent counts at row '+(i+2))
  return {id:c[0],workflow:c[1],counts:Object.fromEntries(headers.slice(2).map((h,j)=>[h,n[j]])),metrics:Object.fromEntries(metrics.map(([k,a,b])=>[k,r[b]?100*r[a]/r[b]:null]))}
 })
}
export function summarize(rows){
 return allowed.map(workflow=>{const group=rows.filter(r=>r.workflow===workflow);return {workflow,n:group.length,metrics:Object.fromEntries(metrics.map(([key])=>{const a=group.map(r=>r.metrics[key]).filter(v=>v!==null);const mean=a.length?a.reduce((x,y)=>x+y,0)/a.length:null;return [key,{n:a.length,mean,sd:a.length>1?Math.sqrt(a.reduce((s,v)=>s+(v-mean)**2,0)/(a.length-1)):null}]}))}})
}
export default function DocumentationEvaluation(){
 const [saved,setSaved]=useState(()=>readStore(KEY,{}))
 const [csv,setCsv]=useState(saved.csv||'')
 const [source,setSource]=useState(saved.source||'')
 const [error,setError]=useState('')
 const [rows,setRows]=useState(saved.rows||[])
 const [dirty,setDirty]=useState(false)
 const summary=summarize(rows)
 const validate=()=>{try{if(!source.trim())throw Error('Enter provenance: evaluator, source records and date.');const next=parseEvaluation(csv);const record={id:uid('EVAL'),csv,source,rows:next,createdAt:new Date().toISOString()};writeStore(KEY,record);setSaved(record);setRows(next);setDirty(false);setError('Validated counts and calculated metrics. Human source verification remains required.')}catch(e){setError(e.message)}}
 const register=()=>{if(dirty||!saved.id||!rows.length)return;addEvidence({id:saved.id,kind:'Documentation evaluation',title:'Research-documentation benchmark',evidenceClass:'User-supplied documentation counts',status:'Computed; source not independently verified',sourceExperiment:saved.source,metrics:{},data:rows,summary});setError('Evaluation artifact registered: '+saved.id)}
 const fmt=x=>x===null?'N/A':x.toFixed(2)
 return <section style={{padding:18,border:'1px solid #48a4e0',borderRadius:16,background:'#102f49',color:'#effaff',display:'grid',gap:12}}><h2>Scientific Results &amp; Validation · Documentation benchmark</h2><p>Evaluate documentation quality using actual manually reviewed records. This module does not run engineering simulations or verify source claims automatically.</p><button className="secondary-action" onClick={()=>downloadArtifact('documentation-evaluation-template.csv',headers.join(',')+'\n','text/csv')}>Download empty CSV template</button><p>Allowed workflows: {allowed.join(', ')}. One row per reviewed document per workflow. Use integer counts; zero denominators are reported as N/A.</p><label>Source and evaluation provenance<input style={{display:'block',width:'100%'}} value={source} onChange={e=>{setSource(e.target.value);setDirty(true)}}/></label><label>Paste CSV counts<textarea style={{display:'block',width:'100%',minHeight:130}} value={csv} onChange={e=>{setCsv(e.target.value);setDirty(true)}}/></label><button className="primary-action" onClick={validate}>Validate counts and compute descriptive statistics</button><p role="status">{error}</p>{dirty&&<p>Unsaved changes. Revalidate before registering or exporting.</p>}{rows.length>0&&<><div style={{overflowX:'auto'}}><table style={{width:'100%',textAlign:'left'}}><thead><tr><th>Workflow</th><th>Documents</th>{metrics.map(([m])=><th key={m}>{m} mean / SD (%)</th>)}</tr></thead><tbody>{summary.map(g=><tr key={g.workflow}><td>{g.workflow}</td><td>{g.n}</td>{metrics.map(([m])=><td key={m}>{fmt(g.metrics[m].mean)} / {fmt(g.metrics[m].sd)}</td>)}</tr>)}</tbody></table></div><h3>Descriptive comparison · actual imported counts</h3>{metrics.map(([m])=><div key={m}><b>{m}</b>{summary.map(g=><div key={g.workflow} style={{display:'grid',gridTemplateColumns:'145px 1fr 65px',alignItems:'center',gap:8,fontSize:12}}><span>{g.workflow}</span><div style={{background:'#0a2035',height:12,borderRadius:6}}><div style={{width:(g.metrics[m].mean??0)+'%',height:'100%',background:'#19d7ed',borderRadius:6}}/></div><span>{fmt(g.metrics[m].mean)}</span></div>)}</div>)}<button disabled={dirty} className="secondary-action" onClick={register}>Register documentation evidence</button><button disabled={dirty} className="secondary-action" onClick={()=>downloadArtifact('documentation-analysis.json',JSON.stringify({source:saved.source,rows,summary},null,2))}>Export calculated analysis JSON</button></>}</section>
}
