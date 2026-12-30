import OmegaX from './omega/OmegaX'
import {useEffect,useState} from 'react'
import Suite from './omega/Suite'
import LoginPortal,{AccessIdentity} from './LoginPortal'
import {authMode,clearSession,listenForAuthChanges,loadSecureSession,restoreSession} from './security/auth'
import './omega/unified.css'
export default function App(){
 const [omega,setOmega]=useState(true)
 const [session,setSession]=useState(()=>restoreSession()),[lang,setLang]=useState('EN')
 useEffect(()=>{let active=true;if(authMode==='supabase')loadSecureSession().then(s=>{if(active)setSession(s)}).catch(()=>{if(active)setSession(null)});const stop=listenForAuthChanges(s=>{if(active)setSession(s)});return()=>{active=false;stop()}},[])
 async function logout(){await clearSession();setSession(null)}
 if(session===undefined)return <div className="secure-loading">Establishing secure laboratory session…</div>
 if(!session)return <LoginPortal onAuthenticated={setSession}/>
 if(omega)return <OmegaX userId={session.user.id} key={session.user.id} onLogout={logout} onClassic={()=>setOmega(false)}/>
 return <div className="unified-lab" dir={lang==='AR'?'rtl':'ltr'}><header className="unified-header"><div className="unified-brand"><span aria-hidden="true">Ω</span><div><strong>AERION NEXUS</strong><small>{lang==='AR'?'مخبر البحث العلمي والهندسة':'Scientific research & engineering laboratory'}</small></div></div><div className="unified-account"><button onClick={()=>setOmega(true)}>OMEGA X</button><button onClick={()=>setLang(x=>x==='AR'?'EN':'AR')}>{lang==='AR'?'English':'العربية'}</button><AccessIdentity session={session} onLogout={logout}/></div></header><main className="unified-main"><Suite key={session.user.id} lang={lang}/></main><footer>{lang==='AR'?'محاكاة عددية • أدلة قابلة للتتبع • مراجعة الباحث':'Numerical simulation • traceable evidence • researcher review'}</footer></div>
}
