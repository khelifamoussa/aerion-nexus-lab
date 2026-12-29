import React,{useEffect,useState} from 'react'
import {supabase} from '../security/supabase'
import {AGENTS} from './hybrid'

export default function Dialogue({lang,project,enabled,context}){
 const L=(en,ar)=>lang==='AR'?ar:en
 const [who,select]=useState('ATLAS'),[texts,draft]=useState({}),[messages,set]=useState([]),[info,status]=useState(''),[sending,busy]=useState(false),[tick,refresh]=useState(0),[size,limit]=useState(24)
 const question=texts[who]||'',connected=Boolean(enabled&&project&&supabase)
 useEffect(()=>{
   set([]);limit(24);status('')
 },[project,who,enabled])
 useEffect(()=>{
   if(!connected)return
   let active=true,running=false
   async function read(){
    if(running||document.hidden)return
    running=true
    try{
     const {data,error}=await supabase.from('aerion_dialogue').select('id,parent_id,kind,body,created_at,context').eq('project_id',project).eq('agent',who).order('created_at',{ascending:false}).limit(size)
     if(error)throw error
     if(active)set(data)
    }catch(e){if(active)status(e.message)}
    finally{running=false}
   }
   read()
   const timer=setInterval(read,60000)
   document.addEventListener('visibilitychange',read)
   return ()=>{active=false;clearInterval(timer);document.removeEventListener('visibilitychange',read)}
 },[project,who,connected,tick,size])
 async function send(event){
  event.preventDefault()
  if(!connected||sending||!question.trim())return
  busy(true)
  try{
   const body=question.trim()
   const {error}=await supabase.from('aerion_dialogue').insert({project_id:project,agent:who,body,context})
   if(error)throw error
   draft(x=>({...x,[who]:''}));refresh(x=>x+1)
   status(L('Private question saved. Await a scheduled research cycle.','حُفظ السؤال الخاص بانتظار دورة البحث السحابية.'))
  }catch(e){status(e.message)}finally{busy(false)}
 }
 const role=AGENTS.find(x=>x.name===who)
 return <section className="o2panel">
 <h2>{L('Private research dialogue','محادثة المخبر الخاصة')}</h2>
 <div className="o2tabs">{AGENTS.map(a=><button type="button" disabled={sending} key={a.name} aria-pressed={who===a.name} className={who===a.name?'active':''} onClick={()=>select(a.name)}>{a.name}<small>{lang==='AR'?a.ar:a.role}</small></button>)}</div>
 <p>{lang==='AR'?role.ar:role.role} · {L('The connected ChatGPT schedule processes messages asynchronously. Only the director can read this inbox.','تصل الإجابة مع دورة البحث المجدولة في ChatGPT. صندوق الأسئلة خاص بمدير المشروع.')}</p>
 {connected?<><form onSubmit={send}>
 <label>{L('Question for ','سؤالك إلى ')}{who}<textarea maxLength={5000} rows={4} disabled={sending} value={question} onChange={e=>draft({...texts,[who]:e.target.value})}/></label>
 <small>{L('Includes current question, journal and numerical summary. No public posting.','يرفق موضوع الدراسة والمجلة والملخص العددي في سجل خاص.')}</small>
 <p><button disabled={!question.trim()||sending}>{sending?'…':L('Queue privately','إرسال إلى صندوق الوكيل')}</button> <button type="button" onClick={()=>refresh(x=>x+1)}>{L('Refresh','تحديث')}</button></p>
 </form><p role="status">{info}</p>
 <div style={{maxHeight:450,overflowY:'auto'}}>{messages.map(m=><article key={m.id} style={{padding:'1rem',borderBlockStart:'1px solid #889fa450'}}>
 <small>{m.kind==='question'?L('You','أنت'):who} · {new Date(m.created_at).toLocaleString()} · {m.context?.revision?.slice?.(0,10)}</small>
 {m.parent_id&&<blockquote dir="auto">{messages.find(x=>x.id===m.parent_id)?.body||L('Earlier question','سؤال سابق')}</blockquote>}
 <p dir="auto" style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{m.body}</p>
 </article>)}{messages.length===size&&size<960&&<button onClick={()=>limit(size+24)}>{L('Earlier entries','المراسلات السابقة')}</button>}</div></>:<p>{L('Sign in as the director and choose your project under Discovery. Preview sessions cannot access private notes.','ادخل بحساب المدير الفعلي واختر مشروعك من الاكتشاف. لا تظهر الملاحظات الخاصة في وضع المعاينة.')}</p>}
 </section>
}
