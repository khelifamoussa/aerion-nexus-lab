import {useEffect,useRef,useState} from 'react'
import {supabase,supabaseConfigured} from '../security/supabase'
export default function OmegaX({onClassic,onLogout,userId}){
 const frame=useRef(null)
 const [ready,setReady]=useState(false)
 useEffect(()=>{
  async function receive(e){
   if(e.origin!==location.origin||!frame.current||e.source!==frame.current.contentWindow||e.data?.type!=='omega-x')return
   const {payload,token}=e.data
   if(typeof token!=='string'||!['feed','ask','control'].includes(payload?.op))return
   try{
    if(!supabaseConfigured||!supabase)throw Error()
    const {data,error}=await supabase.rpc('omega_x_v1',{payload})
    if(error||!data)throw Error()
    if(frame.current?.contentWindow===e.source)e.source.postMessage({token,result:data},e.origin)
   }catch{
    if(frame.current?.contentWindow===e.source)e.source.postMessage({token,error:'الاتصال متاح لجلسة المدير المعتمدة فقط. تحقق من المصادقة والاتصال.'},e.origin)
   }
  }
  window.addEventListener('message',receive)
  setReady(true)
  return ()=>window.removeEventListener('message',receive)
 },[])
 return <div style={{display:'flex',flexDirection:'column',height:'100dvh',width:'100%',background:'#060e19'}}>
  <nav dir="rtl" style={{display:'flex',padding:5,gap:12,justifyContent:'center',background:'#102032'}}>
   <button style={{color:'white',background:'transparent',border:0,cursor:'pointer'}} onClick={onClassic}>واجهة المخبر السابقة</button>
   <button style={{color:'white',background:'transparent',border:0,cursor:'pointer'}} onClick={onLogout}>تسجيل الخروج</button>
  </nav>
  {ready&&<iframe ref={frame} title="مركز القيادة" style={{border:0,display:'block',flex:1,width:'100%',minHeight:0}} src={import.meta.env.BASE_URL+'omega-x/index.html#'+encodeURIComponent(userId)}/>}
 </div>
}