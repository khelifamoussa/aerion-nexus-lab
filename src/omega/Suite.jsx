import React,{useState,useEffect} from 'react';
import PublicationStudio from './PublicationStudio';
import HybridAgents from './HybridAgents';
import Comparison from './Comparison';
import {defaults,trajectories,disturbances} from './engine';
import {researchCycle,draftReport,agentPipeline,SUITE_VERSION} from './suite';
import {cloudProjects,cloudSave,cloudGet} from './cloud';
import {appendMemory,searchMemory,getMemory} from './memory';
import './suite.css';

const file=(name,text,mime='text/plain')=>{const url=URL.createObjectURL(new Blob([text],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
const fmt=(x,d=5)=>Number.isFinite(x)?x.toFixed(d):'—';

export default function Suite({lang='EN'}){
 const ar=lang==='AR',L=(e,a)=>ar?a:e;
 const [problem,P]=useState(''),[journal,J]=useState('IEEE Access'),[params,S]=useState({...defaults}),[rounds,RO]=useState(2),[budget,BU]=useState(8),[consent,C]=useState(false);
 const [record,R]=useState(null),[busy,B]=useState(false),[message,M]=useState(''),[projects,PS]=useState([]),[project,PR]=useState('');
 const [memory,ME]=useState([]),[query,Q]=useState(''),[saved,SA]=useState(null),[tab,T]=useState(0),[draft,D]=useState('');
 const [author,A]=useState(''),[affiliation,AF]=useState(''),[refs,RF]=useState([]),[keyword,K]=useState(''),[cloudRecord,CR]=useState(null),[agentAnswers,AA]=useState([]),[comparison,SC]=useState(null);

 const invalidateRun=()=>{R(null);D('');SA(null);CR(null);RF([]);AA([]);SC(null)};
 const changeProblem=v=>{P(v);invalidateRun();C(false)};
 const updateParams=patch=>{S(current=>({...current,...patch}));invalidateRun()};
 const updateJournal=v=>{J(v);invalidateRun()};
 const updateProject=v=>{PR(v);invalidateRun()};
 const updateRounds=v=>{RO(v);invalidateRun()};
 const updateBudget=v=>{BU(v);invalidateRun()};
 const writable=projects.some(x=>x.id===project&&['director','researcher'].includes(x.role));
 const task=async fn=>{B(true);M('');try{await fn()}catch(e){M(e.message||String(e))}finally{B(false)}};

 useEffect(()=>{let active=true;cloudProjects().then(x=>{if(active){PS(x);PR(x[0]?.id||'')}}).catch(e=>{if(active)M(e.message)});return()=>{active=false}},[]);

 const execute=(mode='full')=>task(async()=>{
  if(!consent||!problem.trim())throw Error(L('Confirm the supported model and enter a problem','أكد نطاق النموذج وأدخل المشكلة العلمية'));
  const useRounds=mode==='quick'?1:rounds,useBudget=mode==='quick'?4:budget;
  const cycle=researchCycle(params,{rounds:useRounds,budget:useBudget,seed:42});
  const next={title:problem.trim().split(/\n/)[0].slice(0,180),problem,journal,cycle,version:SUITE_VERSION,projectId:project,runMode:mode,createdAt:new Date().toISOString()};
  R(next);D(cycle.validationStatus==='PASS'?draftReport(next):'');SA(null);CR(null);RF([]);AA([]);SC(null);T(2);
  M(cycle.validationStatus==='PASS'
    ?L('Full pipeline completed and VALIDATOR passed. HERMES manuscript draft unlocked.','اكتمل المسار ونجح VALIDATOR. تم فتح مسودة HERMES.')
    :L('Pipeline completed but publication remains locked until validation passes.','اكتمل المسار لكن النشر يبقى مقفلاً حتى نجاح التحقق.'));
 });

 const save=()=>task(async()=>{
  if(!record||!writable||record.projectId!==project)throw Error('Run in the selected writable project first');
  let x=cloudRecord;if(!x){x=await cloudSave(project,{...record,params:record.cycle.parameters,comparison});CR(x)}
  const m=await appendMemory(project,{title:record.title,problem:record.problem,recordType:'experiment',payload:{experimentId:x.id,code:x.code,params:record.cycle.optimized.parameters,checks:record.cycle.checks,journal:record.journal,draft,validationStatus:record.cycle.validationStatus,comparison,agentHandoffs:agentAnswers.map((response,index)=>({agent:['ATLAS','ORION','VECTRA','HERMES'][index],response})),externalResponsesUnverified:true}});
  SA(m.id);M('Saved '+x.code+' / '+m.id);ME(await searchMemory(project,query));
 });

 const archiveAgents=()=>task(async()=>{
  if(!record||!writable||record.projectId!==project)throw Error('Select the writable project used for this experiment before archiving');
  if(!agentAnswers.length)throw Error('No agent handoffs to archive');
  let experiment=cloudRecord;
  if(!experiment){experiment=await cloudSave(project,{...record,params:record.cycle.parameters,comparison});CR(experiment)}
  const m=await appendMemory(project,{title:record.title+' — four-agent handoffs',problem:record.problem,recordType:'review',parentId:saved||null,payload:{experimentId:experiment.id,experimentCode:experiment.code,params:record.cycle.parameters,comparison,journal:record.journal,runVersion:record.version,validationStatus:record.cycle.validationStatus,validationScore:record.cycle.validationScore,checks:record.cycle.checks,draft,agentHandoffs:agentAnswers.map((response,index)=>({agent:['ATLAS','ORION','VECTRA','HERMES'][index],response})),externalResponsesUnverified:true}});
  SA(m.id);ME(await searchMemory(project,query));M('Archived four-agent handoffs: '+m.id)
 });
 const choose=async m=>task(async()=>{
  const x=await getMemory(project,m.id);
  let source=x;
  if(!source.payload?.experimentId&&source.parent_id)source=await getMemory(project,source.parent_id);
  const payload=x.payload||{},sourcePayload=source.payload||{};
  const experimentId=payload.experimentId||sourcePayload.experimentId;
  let experiment=null,stored=null;
  if(experimentId){stored=await cloudGet(project,experimentId);if(stored?.specification?.cycle)experiment={...stored.specification,projectId:project}}
  const savedParams=experiment?.cycle?.parameters||sourcePayload.params||payload.params||{};
  P(x.problem||source.problem||'');J(payload.journal||sourcePayload.journal||journal);
  S({...defaults,...Object.fromEntries(Object.keys(defaults).filter(k=>savedParams[k]!==undefined).map(k=>[k,savedParams[k]]))});
  const handoffs=(payload.agentHandoffs||payload.handoffs||sourcePayload.agentHandoffs||[]).map(h=>typeof h==='string'?h:h.response).filter(Boolean);
  R(experiment);D(payload.draft||sourcePayload.draft||handoffs[3]||(experiment?.cycle?.validationStatus==='PASS'?draftReport(experiment):''));
  RF([]);AA(handoffs);
  SC(payload.comparison||sourcePayload.comparison||experiment?.comparison||null);
  SA(x.id);CR(stored?{id:stored.id,code:stored.code}:null);C(!!experiment);T(0)
 });
 const bibliography=refs.filter(x=>x.selected).map((x,i)=>'['+(i+1)+'] '+x.title+'. DOI: '+x.doi).join('\n');
 const documentText=()=>[author,affiliation,draft,bibliography?'## Retrieved bibliography candidates (relevance not verified)\n'+bibliography:''].filter(Boolean).join('\n\n');
 const lookup=()=>task(async()=>{if(!keyword.trim())throw Error('Enter public search terms');const u=new URL('https://api.crossref.org/works');u.searchParams.set('query.bibliographic',keyword);u.searchParams.set('rows','30');u.searchParams.set('filter','from-pub-date:2023-01-01,type:journal-article');u.searchParams.set('select','DOI,title,published');const r=await fetch(u);if(!r.ok)throw Error('Crossref HTTP '+r.status);const data=await r.json();RF(data.message.items.filter(x=>x.DOI&&x.title?.[0]).map(x=>({doi:x.DOI,title:x.title[0],year:x.published?.['date-parts']?.[0]?.[0],selected:false})));M('Crossref metadata retrieved; inspect each original paper before citing.')});
 const tabs=[L('Discovery','الاكتشاف'),L('Experiments','التجارب'),L('Validation','التحقق'),L('Memory','الذاكرة'),L('Publication','النشر'),L('Four Agents','الوكلاء الأربعة')];
 const c=record?.cycle,pipeline=record?agentPipeline(record):[],validator=pipeline.find(x=>x.name==='VALIDATOR');
 const statusClass=c?.validationStatus?.toLowerCase()||'idle';

 return <div className="omega2" dir={ar?'rtl':'ltr'}>
  <section className="o2hero">
   <div><small>AERION NEXUS · EVIDENCE-GOVERNED RESEARCH OS</small><h1>{L('Autonomous UAV Research Pipeline','مسار البحث الذاتي للدرون والتحكم')}</h1><p>{L('One scientific problem → computed experiments → independent validation → manuscript gate.','مشكلة علمية واحدة ← تجارب محسوبة ← تحقق مستقل ← بوابة المقال العلمي.')}</p></div>
   <div className={'validation-orb '+statusClass}><small>VALIDATOR</small><b>{c?.validationStatus||'IDLE'}</b><span>{c?c.validationScore+'/100':'—'}</span></div>
  </section>

  <nav className="o2tabs">{tabs.map((x,i)=><button key={i} disabled={busy} className={tab===i?'active':''} onClick={()=>T(i)}><small>0{i+1}</small>{x}</button>)}</nav>
  <div className="o2status" role="status">{busy?L('Processing real numerical computations…','جاري تنفيذ الحسابات العددية…'):message}</div>

  {tab===0&&<section className="o2panel discovery-v3">
   <h2>{L('Research mission','المهمة البحثية')}</h2>
   <label className="wide">{L('Scientific problem','المشكلة العلمية')}<textarea value={problem} onChange={e=>changeProblem(e.target.value)} placeholder={L('Example: improve circular UAV tracking under crosswind-equivalent force using constrained MPC while reducing RMSE and control effort.','مثال: تحسين تتبع مسار دائري تحت اضطراب رياح مكافئ باستعمال MPC مع تقليل RMSE وجهد التحكم.')}/></label>

   <div className="config-group"><h3>{L('Research context','سياق البحث')}</h3><div className="o2fields">
    <label>{L('Target journal','المجلة المستهدفة')}<select value={journal} onChange={e=>updateJournal(e.target.value)}>{['IEEE Access','IEEE Transactions on Control Systems Technology','Control Engineering Practice','ISA Transactions','Applied Sciences','Other'].map(x=><option key={x}>{x}</option>)}</select></label>
    <label>{L('Cloud project','المشروع السحابي')}<select disabled={busy} value={project} onChange={e=>updateProject(e.target.value)}><option value="">Local only</option>{projects.map(x=><option key={x.id} value={x.id}>{x.title} · {x.role}</option>)}</select></label>
    <label>{L('Trajectory','المسار')}<select value={params.trajectory} onChange={e=>updateParams({trajectory:e.target.value})}>{trajectories.map(x=><option key={x}>{x}</option>)}</select></label>
   </div></div>

   <div className="config-group"><h3>{L('3D translational plant','النموذج الانتقالي ثلاثي الأبعاد')}</h3><div className="o2fields">
    {['mass','drag','lag','dt','horizon','forceLimit'].map(k=><label key={k}>{k}<input type="number" step="any" value={params[k]} onChange={e=>updateParams({[k]:e.target.valueAsNumber})}/></label>)}
   </div><p className="scope-note">{L('Scope: translational point-mass + force lag. No attitude, rotor aerodynamics, motor electromagnetic model, obstacle avoidance or real flight.','النطاق: حركة انتقالية + تأخر القوة. لا يتضمن زوايا الطائرة أو ديناميكا المراوح أو المحرك الكهرومغناطيسي أو الطيران الحقيقي.')}</p></div>

   <div className="config-group"><h3>{L('Disturbance & uncertainty','الاضطراب وعدم اليقين')}</h3><div className="o2fields">
    <label>{L('Disturbance type','نوع الاضطراب')}<select value={params.disturbanceType} onChange={e=>updateParams({disturbanceType:e.target.value})}>{disturbances.map(x=><option key={x}>{x}</option>)}</select></label>
    {['disturbanceAmplitude','disturbanceDirection','noiseSigma','uncertaintyPct'].map(k=><label key={k}>{k}<input type="number" step="any" value={params[k]} onChange={e=>updateParams({[k]:e.target.valueAsNumber})}/></label>)}
   </div><p className="scope-note">{L('Disturbance amplitude is an equivalent external force in N; it is not automatically interpreted as wind speed.','سعة الاضطراب هي قوة خارجية مكافئة بالنيوتن، ولا تُفسّر تلقائياً كسرعة رياح.')}</p></div>

   <div className="config-group"><h3>{L('Baseline PID','المتحكم المرجعي PID')}</h3><div className="o2fields">{['kp','ki','kd'].map(k=><label key={k}>{k}<input type="number" step="any" value={params[k]} onChange={e=>updateParams({[k]:e.target.valueAsNumber})}/></label>)}</div></div>

   <div className="config-group"><h3>{L('Constrained predictive controller','المتحكم التنبؤي المقيد')}</h3><div className="o2fields">{['mpcNp','mpcQpos','mpcQvel','mpcR','mpcIterations'].map(k=><label key={k}>{k}<input type="number" step="any" value={params[k]} onChange={e=>updateParams({[k]:e.target.valueAsNumber})}/></label>)}</div></div>

   <div className="config-group"><h3>{L('Optimization budget','ميزانية التحسين')}</h3><div className="o2fields"><label>{L('Search rounds','دورات البحث')}<input type="number" min="1" max="4" value={rounds} onChange={e=>updateRounds(e.target.valueAsNumber)}/></label><label>{L('Candidates / round','المرشحون / دورة')}<input type="number" min="2" max="16" value={budget} onChange={e=>updateBudget(e.target.valueAsNumber)}/></label></div></div>

   <label className="o2check"><input type="checkbox" checked={consent} onChange={e=>{C(e.target.checked);if(!e.target.checked)invalidateRun()}}/><span>{L('I understand this is a reproducible numerical research model, not a complete real quadrotor or real-flight validation.','أفهم أن هذا نموذج بحث عددي قابل لإعادة الإنتاج وليس نموذج كوادروتور كامل أو تحقق طيران حقيقي.')}</span></label>
   <div className="run-actions"><button className="pipeline-run" disabled={busy||!consent||!problem.trim()} onClick={()=>execute('full')}>{L('RUN FULL RESEARCH PIPELINE','تشغيل مسار البحث الكامل')}</button><button disabled={busy||!consent||!problem.trim()} onClick={()=>execute('quick')}>{L('RUN QUICK TEST','تشغيل اختبار سريع')}</button></div>
   <p className="scope-note">{L('Quick Test uses one round and four candidates and is explicitly not publication-grade.','الاختبار السريع يستعمل دورة واحدة وأربعة مرشحين وليس تشغيلًا بجودة النشر.')}</p>
  </section>}

  {tab===1&&<section className="o2panel"><h2>{L('Computed experiments','التجارب المحسوبة')}</h2>{!c?<p>{L('Run the pipeline first.','شغّل المسار أولاً.')}</p>:<>
   <div className="o2metrics"><article><small>PID · configured disturbance</small><strong>{fmt(c.baseline[0].metrics.rmse)} m</strong><small>RMSE</small></article><article><small>Initial MPC</small><strong>{fmt(c.baseline[1].metrics.rmse)} m</strong><small>RMSE</small></article><article><small>Optimized MPC</small><strong>{fmt(c.optimized.metrics.rmse)} m</strong><small>RMSE</small></article><article><small>Control effort</small><strong>{fmt(c.optimized.metrics.effort,3)}</strong><small>N²s proxy</small></article></div>
   <h3>{L('Robustness scenarios','سيناريوهات المتانة')}</h3><table><thead><tr><th>Scenario</th><th>PID RMSE</th><th>MPC RMSE</th><th>MPC IAE</th><th>Peak force</th></tr></thead><tbody>{c.robustness.map((x,i)=><tr key={x.name}><td>{x.name}</td><td>{fmt(c.pidRobustness[i]?.result.metrics.rmse)}</td><td>{fmt(x.result.metrics.rmse)}</td><td>{fmt(x.result.metrics.iae)}</td><td>{fmt(x.result.metrics.peakForce,3)} N</td></tr>)}</tbody></table>
   <h3>{L('Optimization history','سجل التحسين')}</h3><table><thead><tr><th>Round</th><th>Objective</th><th>RMSE</th><th>Effort</th></tr></thead><tbody>{c.history.map(x=><tr key={x.round}><td>{x.round}</td><td>{fmt(x.ranked[0].objective,6)}</td><td>{fmt(x.ranked[0].rmse,6)}</td><td>{fmt(x.ranked[0].effort,3)}</td></tr>)}</tbody></table>
   <button onClick={()=>file('aerion-research-evidence.json',JSON.stringify(record,null,2),'application/json')}>JSON</button>
   <button onClick={()=>T(2)}>{L('Open VALIDATOR','فتح VALIDATOR')}</button>
   <Comparison cycle={c} comparison={comparison} onComparison={SC} lang={lang}/>
  </>}</section>}

  {tab===2&&<section className="o2panel validation-panel"><h2>{L('Independent numerical validation','التحقق العددي المستقل')}</h2>{!c?<p>{L('No research run yet.','لا توجد دورة بحث بعد.')}</p>:<>
   <div className={'validation-gate '+statusClass}><strong>{c.validationStatus}</strong><span>{c.validationScore}/100</span><small>{c.validationStatus==='PASS'?L('APPROVED FOR MANUSCRIPT GENERATION','مسموح بإنشاء المسودة'):L('PUBLICATION LOCKED','النشر مقفل')}</small></div>
   <div className="o2metrics">{Object.entries(c.checks).map(([k,v])=><article key={k}><small>{k}</small><strong>{v?'PASS':'FAIL'}</strong></article>)}</div>
   <h3>{L('Claim-to-evidence audit','تدقيق الادعاءات مقابل الأدلة')}</h3><table><thead><tr><th>Claim</th><th>Evidence</th><th>Status</th></tr></thead><tbody>
    <tr><td>Optimized MPC RMSE</td><td>{fmt(c.optimized.metrics.rmse,6)} m · computed trace</td><td>VERIFIED NUMERICALLY</td></tr>
    <tr><td>RMSE change vs PID</td><td>{fmt(c.improvement.rmsePct,2)}% from same configured scenario</td><td>{c.improvement.rmsePct>0?'IMPROVEMENT':'DEGRADATION'}</td></tr>
    <tr><td>Composite objective vs PID</td><td>{fmt(c.performance?.optimizedObjective,6)} vs {fmt(c.performance?.baselineObjective,6)}</td><td>{c.performance?.compositeBenefit?'IMPROVEMENT':'DEGRADATION'}</td></tr><tr><td>Robustness across declared scenarios</td><td>{c.robustness.length} scenarios stored</td><td>{c.checks.robustnessComplete?'PASS':'FAIL'}</td></tr>
    <tr><td>Real-flight superiority</td><td>No real-flight evidence</td><td>BLOCKED</td></tr>
   </tbody></table>
   <h3>{L('Scientific limitations','الحدود العلمية')}</h3>{c.limitations.map(x=><p key={x}>• {x}</p>)}
   {c.validationStatus==='PASS'?<button onClick={()=>T(4)}>{L('Open HERMES manuscript','فتح مسودة HERMES')}</button>:<button onClick={()=>T(0)}>{L('Return to configuration','العودة إلى الإعداد')}</button>}
  </>}</section>}

  {tab===3&&<section className="o2panel"><h2>{L('Scientific memory','الذاكرة العلمية')}</h2><p>{projects.find(x=>x.id===project)?.title||'No cloud project selected'}</p><button disabled={busy||!record||!writable||!!saved} onClick={save}>{L('Save evidence and lineage','حفظ الأدلة وتسلسل البحث')}</button>{saved&&<p>Memory ID: {saved}</p>}<label>{L('Search previous problems','بحث في الأبحاث السابقة')}<input value={query} onChange={e=>Q(e.target.value)}/></label><button disabled={busy||!project} onClick={()=>task(async()=>ME(await searchMemory(project,query)))}>{L('Search / refresh','بحث / تحديث')}</button>{memory.map(x=><article className="o2memory" key={x.id}><div><b>{x.title}</b><p>{x.record_type} · {x.created_at}</p></div><button disabled={busy} onClick={()=>choose(x)}>{L('Continue','استكمال')}</button></article>)}</section>}

  {tab===4&&<section className="o2panel"><h2>{L('HERMES publication studio','استوديو HERMES للنشر')}</h2>{!c?<p>{L('Run and validate a study first.','شغّل الدراسة وحقق منها أولاً.')}</p>:c.validationStatus!=='PASS'?<div className="publication-lock"><b>{L('Locked by VALIDATOR','مقفل بواسطة VALIDATOR')}</b><p>{L('The final manuscript cannot be generated while numerical validation or performance-benefit gates are partial or failed.','لا يمكن إنشاء المقال النهائي ما دام التحقق جزئياً أو فاشلاً.')}</p></div>:<>
   <p>{L('Structured draft generated from computed evidence. Human review and source verification remain mandatory.','تم إنشاء مسودة من الأدلة المحسوبة. تبقى مراجعة الباحث والتحقق من المصادر إلزاميين.')}</p>
   <label>{L('Author','المؤلف')}<input value={author} onChange={e=>A(e.target.value)}/></label><label>{L('Affiliation','المؤسسة')}<input value={affiliation} onChange={e=>AF(e.target.value)}/></label>
   <label>{L('Public literature keywords','كلمات البحث العامة')}<input value={keyword} onChange={e=>K(e.target.value)}/></label><button disabled={busy||!keyword.trim()} onClick={lookup}>{L('Retrieve DOI metadata','استرجاع بيانات DOI')}</button>
   {refs.map((x,i)=><label className="o2check" key={x.doi}><input type="checkbox" checked={x.selected} onChange={e=>RF(old=>old.map((v,j)=>j===i?{...v,selected:e.target.checked}:v))}/><span>{x.title} ({x.year||'n.d.'}) <a href={'https://doi.org/'+encodeURI(x.doi)} target="_blank" rel="noreferrer">{x.doi}</a></span></label>)}
   <PublicationStudio text={documentText()} draft={draft} onDraft={D} record={record} comparison={null} lang={lang}/>
   <button disabled={!draft} onClick={()=>file('aerion-validated-draft.md',documentText(),'text/markdown')}>Markdown</button>
  </>}</section>}

  {tab===5&&<>
   <HybridAgents lang={lang} context={{problem,journal}} record={record} comparison={comparison} answers={agentAnswers} onAnswers={AA} onDraft={D} onNavigate={T} onArchive={archiveAgents} canArchive={writable&&!!record&&record.projectId===project} busy={busy}/>
   <section className="o2panel"><h2>{L('Local numerical VALIDATOR','مدقق النتائج العددي المحلي')}</h2><p>{L('VALIDATOR is a deterministic local gate, not a fifth external AI agent. It alone controls whether the manuscript gate opens.','VALIDATOR بوابة حسابية محلية وليس وكيلاً خامساً خارجياً. وهو الذي يتحكم وحده في فتح بوابة المقال.')}</p>{!validator?<p>{L('Run a numerical experiment before requesting evidence-based agent analysis.','شغّل تجربة عددية قبل طلب تحليل الوكلاء المبني على الأدلة.')}</p>:<article className={'agent-card '+validator.status.toLowerCase()}><h3>VALIDATOR · {c.validationScore}/100</h3><strong>{validator.status}</strong><p>{validator.summary}</p><ul>{validator.evidence.map(x=><li key={x}>{x}</li>)}</ul></article>}</section>
  </>}
 </div>;
}