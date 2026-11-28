import { useEffect, useState } from 'react'
import { Activity, Bot, CheckCircle2, ChevronDown, Maximize2, Minimize2, PanelTop, RotateCcw, X } from 'lucide-react'

export function EntrySequence({onDone}){
 const [visible,setVisible]=useState(()=>sessionStorage.getItem('aerion.entry.seen')!=='1')
 useEffect(()=>{if(!visible)return;const t=setTimeout(()=>{sessionStorage.setItem('aerion.entry.seen','1');setVisible(false);onDone?.()},1650);return()=>clearTimeout(t)},[visible,onDone])
 if(!visible)return null
 return <div className="entry-sequence" role="dialog" aria-label="Entering AERION NEXUS laboratory"><div className="entry-core"><i/><i/><i/><span/></div><small>AERION NEXUS LAB</small><h1>WELCOME TO THE AUTONOMOUS RESEARCH FACILITY</h1><p>FROM RESEARCH PROBLEM TO AUTONOMOUS INTELLIGENCE</p><button onClick={()=>{sessionStorage.setItem('aerion.entry.seen','1');setVisible(false);onDone?.()}}>Skip</button></div>
}

export function LabWindowFrame({title,children,minimized,onMinimize,onClose}){
 const key='aerion.window.'+title
 const saved=()=>{try{return JSON.parse(localStorage.getItem(key)||'{}')}catch{return{}}}
 const [maximized,setMaximized]=useState(()=>saved().maximized!==false)
 const [docked,setDocked]=useState(()=>saved().docked||'center')
 useEffect(()=>localStorage.setItem(key,JSON.stringify({maximized,docked})),[key,maximized,docked])
 if(minimized)return null
 return <section className={'lab-window-frame '+(maximized?'maximized ':'floating ')+('dock-'+docked)}>
  <header className="lab-window-bar"><div className="window-signal"><i/><span><small>ACTIVE RESEARCH WINDOW</small><b>{title}</b></span></div><div className="window-tools"><button title="Dock window" onClick={()=>setDocked(x=>x==='center'?'right':x==='right'?'left':'center')}><PanelTop/></button><button title={maximized?'Restore window':'Maximize window'} onClick={()=>setMaximized(x=>!x)}>{maximized?<Minimize2/>:<Maximize2/>}</button><button title="Minimize" onClick={onMinimize}><ChevronDown/></button><button title="Close" className="close" onClick={onClose}><X/></button></div></header>
  <div className="lab-window-content">{children}</div>
 </section>
}

export function LabTaskbar({view,setView,minimized,onRestore,running}){
 const tabs=['Mission Control','Four Agents','Digital Twin','Simulation']
 return <footer className="lab-taskbar"><div className="task-brand"><span/><b>ACTIVE WINDOWS</b></div><div className="task-tabs">{tabs.map(x=><button key={x} className={view===x&&!minimized?'active':''} onClick={()=>{setView(x);onRestore()}}>{x==='Mission Control'?<Activity/>:x==='Four Agents'?<Bot/>:x==='Simulation'?<Activity/>:<RotateCcw/>}<span>{x}</span></button>)}</div><div className="task-processes"><b>ACTIVE PROCESSES</b><span className={running?'running':''}><Activity/>UAV Simulation <em>{running?'RUNNING':'READY'}</em></span><span><CheckCircle2/>Evidence Store <em>ONLINE</em></span><span><Bot/>AI Mode <em>LOCAL</em></span></div></footer>
}
