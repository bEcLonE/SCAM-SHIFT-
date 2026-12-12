import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { StatusToast } from './presentation'

type Tone='success'|'error'
type Notify=(message:string,tone?:Tone)=>void
type Notice={id:number;message:string;tone:Tone}
const NotificationContext=createContext<Notify>(()=>{})

export function NotificationProvider({children}:{children:ReactNode}) {
  const [notice,setNotice]=useState<Notice|null>(null)
  const sequence=useRef(0)
  const notify=useCallback<Notify>((message,tone='success')=>{
    setNotice(message?{id:++sequence.current,message,tone}:null)
  },[])
  const dismiss=useCallback(()=>setNotice(null),[])
  useEffect(()=>{
    if(!notice)return
    const timer=window.setTimeout(dismiss,notice.tone==='error'?8000:5000)
    return ()=>window.clearTimeout(timer)
  },[notice,dismiss])
  return <NotificationContext.Provider value={notify}>
    {children}
    {notice&&<StatusToast key={notice.id} label="SCAM SHIFT" heading={notice.tone==='error'?'Chưa thể hoàn tất':'Thông báo'} detail={notice.message} tone={notice.tone} onDismiss={dismiss}/>}
  </NotificationContext.Provider>
}

export const useNotification=()=>useContext(NotificationContext)
