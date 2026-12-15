import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import { WorkstationDrawing } from './workstation-drawing'
import type { Case } from '../game/cases'

const icons:Record<string,string> = {
  browser:'M3 4h18v16H3z M3 8h18 M6 6h1 M9 6h1',
  document:'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6m-6 4h6',
  phone:'M7 3h10v18H7z M10 17h4 M10 6h4',
  media:'M3 5h18v14H3z M5 16l4-4 3 3 4-5 3 6 M8 9h.1',
  directory:'M5 3h15v18H5z M3 7h3m-3 5h3m-3 5h3 M11 9h5m-5 5h5',
  shield:'M12 3l8 3v5c0 5-3 8-8 10-5-2-8-5-8-10V6z M9 12l2 2 4-5',
  mail:'M3 5h18v14H3z M3 6l9 7 9-7',
  work:'M3 8h18v12H3z M8 8V4h8v4 M3 12h18 M10 12v2h4v-2',
  identity:'M3 5h18v14H3z M7 15c0-3 5-3 5 0 M9.5 9h.1 M15 10h3m-3 4h3',
  broadcast:'M5 10h4l8-5v14l-8-5H5z M8 14l2 6 M20 9l2-2m-2 8l2 2',
  lock:'M6 11h12v10H6z M9 11V8a3 3 0 016 0v3',
  play:'M8 5l11 7-11 7z',
  audio:'M4 9h4l5-4v14l-5-4H4z M16 9c2 1 2 5 0 6m2-8c4 3 4 7 0 10',
  muted:'M4 9h4l5-4v14l-5-4H4z M17 10l4 4m0-4l-4 4',
  timer:'M12 4a8 8 0 100 16 8 8 0 000-16z M12 8v5l3 1',
  check:'M5 12l4 4L19 6',
  cross:'M6 6l12 12M18 6 6 18',
  warning:'M12 3 2 20h20zM12 9v4m0 3h.01',
  folder:'M3 6h7l2 2h9v12H3z M3 11h18',
  'folder-open':'M3 20V6h7l2 2h8v3 M3 20l4-9h15l-4 9z'
}
export function Icon({name,className}:{name:string;className?:string}) {
  return <svg aria-hidden="true" className={className ?? 'ui-icon'} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name] ?? icons.document}/></svg>
}
export const caseSymbols = ['mail','work','identity','phone','broadcast']

export function Portrait({index}:{index:number}) {
  const colors=['#9f805d','#67697c','#66828d','#8d7067','#627d73','#8a8671']
  const longerHair=index===1 || index===3
  return <svg className="intake-portrait" viewBox="0 0 60 70" aria-hidden="true">
    <path fill={colors[index]} d="M0 0h60v70H0z"/>
    <path stroke="#eddfbf" opacity=".55" d="M6 16V6h10m28 0h10v10M6 54v10h10m28 0h10V54"/>
    <path fill="#303039" d={longerHair?'M13 47V23a17 17 0 0134 0v24z':'M15 28v-7a15 15 0 0130 0v8z'}/>
    <path fill="#d8ad88" d="M24 39h12v13H24z M17 29c0-8 5-14 13-14s13 6 13 14-6 16-13 16-13-8-13-16"/>
    <path fill="#303039" d="M16 24c1-10 7-15 15-15 7 0 13 6 14 15-6-1-12-3-16-8-3 5-8 7-13 8"/>
    <path fill="#293d4a" d="M8 70V61c0-9 9-13 16-14l6 7 6-7c7 1 16 5 16 14v9z"/>
    <path fill="none" stroke="#6a4640" strokeLinecap="round" d="M23 29h2m10 0h2m-10 8c2 1 4 1 6 0"/>
  </svg>
}

export function SystemStatus() {
  return <span className="system-status"><i aria-hidden="true"/>SYSTEM ONLINE</span>
}

export function EvidenceToast({id,title}:{id:string;title:string}) {
  return <StatusToast label="Bằng chứng mới" heading="Đã thu thập bằng chứng" detail={<><b>{id}</b> · {title}</>}/>
}

export function StatusToast({label,heading,detail,tone='success',onDismiss}:{label:string;heading:string;detail:ReactNode;tone?:'success'|'error';onDismiss?:()=>void}) {
  const toast=useRef<HTMLElement>(null)
  useEffect(()=>{
    const element=toast.current
    if(!element) return
    element.showPopover?.()
    return ()=>{
      if(typeof element.hidePopover==='function' && element.isConnected && element.matches(':popover-open')) element.hidePopover()
    }
  },[])
  return <aside ref={toast} className={`evidence-toast${onDismiss?' status-toast':''}${tone==='error'?' is-error':''}`} popover="manual" role={tone==='error'?'alert':'status'} aria-atomic="true">
    <div className="evidence-toast-icon" aria-hidden="true"><Icon name={tone==='error'?'warning':'document'}/><span><Icon name={tone==='error'?'cross':'check'}/></span></div>
    <div className="evidence-toast-copy"><span className="evidence-toast-label">{label}</span>
      <strong>{heading}</strong><small>{detail}</small></div>
    {onDismiss&&<button type="button" className="status-toast-close" aria-label="Đóng thông báo" onClick={onDismiss}><Icon name="cross"/></button>}
  </aside>
}

export function Workstation() {
  const scene = useRef<HTMLDivElement>(null)
  function move(event:PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bounds = event.currentTarget.getBoundingClientRect()
    scene.current?.style.setProperty('--scene-x',((event.clientX-bounds.left)/bounds.width-.5)*10+'px')
    scene.current?.style.setProperty('--scene-y',((event.clientY-bounds.top)/bounds.height-.5)*8+'px')
  }
  return <div className="workstation" aria-hidden="true" onPointerMove={move} onPointerLeave={()=>{
    scene.current?.style.removeProperty('--scene-x');scene.current?.style.removeProperty('--scene-y')
  }}>
    <div className="workstation-scene" ref={scene}>
      <WorkstationDrawing />
    </div>
    <div className="workstation-status"><SystemStatus/></div>
    <span className="incoming-case"><b>● INCOMING CASE</b><span>CASE-001 / PENDING</span></span>
    <div className="menu-dust"><i/><i/><i/><i/></div>
  </div>
}

export function AnimatedProgress({label,value,max}:{label:string;value:number;max:number}) {
  return <div className="animated-progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
    <span style={{transform:'scaleX('+value/max+')'}}/>
  </div>
}

export function TerminalDialog({label,onDismiss,children,transitioning=false}:{label:string;onDismiss?:()=>void;children:ReactNode;transitioning?:boolean}) {
  const dialog=useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{
    const element=dialog.current
    if (!element) return
    const opener=document.activeElement
    element.showModal()
    return ()=>{
      if(element.open) element.close()
      if(opener instanceof HTMLElement && opener.isConnected) opener.focus({preventScroll:true})
    }
  },[])
  return <dialog ref={dialog} className="terminal-dialog" data-transitioning={transitioning} aria-label={label} onCancel={event=>{event.preventDefault();onDismiss?.()}}>{children}</dialog>
}

export function CaseLoading({game,code,date,onReveal,onDismiss}:{game:Case;code:string;date:string;onReveal:()=>void;onDismiss:()=>void}) {
  const [ready,setReady] = useState(false)
  const [transitioning,setTransitioning] = useState(false)
  useEffect(()=>{
    const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
    setReady(quiet)
    const finish=window.setTimeout(()=>setReady(true),quiet?0:940)
    const transition=quiet?undefined:window.setTimeout(()=>{
      setTransitioning(true)
      onReveal()
    },1280)
    const enter=window.setTimeout(onDismiss,quiet?520:1800)
    return ()=>{window.clearTimeout(finish);window.clearTimeout(transition);window.clearTimeout(enter)}
  },[onReveal,onDismiss])
  const number=code.startsWith('CASE-')?code.slice(5):code
  const [hour,minute]=game.time.split(':')
  const clock=String(Number(hour)%12||12).padStart(2,'0')+':'+minute+(Number(hour)>=12?' PM':' AM')
  return <TerminalDialog label="Hồ sơ tiếp nhận" transitioning={transitioning}>
    <section className="intro-file case-loading">
      <div className="loading-ornaments" aria-hidden="true">
        <div className="loading-rings"/><span className="loading-watermark">{code.startsWith('CASE-') ? number : ''}</span>
        <div className="loading-terminal"><span className="loading-radar"/><span>● TERMINAL ACTIVE</span></div>
      </div>
      <aside className="loading-dossier" aria-hidden="true"><strong>CASE DATA</strong>
        <small>CASE ID</small><span>{code}</span><small>LEVEL</small>
        <span className="loading-level">{Array.from({length:5},(_,i)=><i key={i} className={i<game.level?'filled':undefined}/>)}</span>
        <small>SHIFT</small><span>01</span>
      </aside>
      <span className="loading-stamp">CASE FILE {number}</span>
      <h2>{game.title}</h2><p className="loading-topic">{game.topic}</p>
      <p className="loading-meta">{date.replaceAll('/','.')} / {clock} / LEVEL {String(game.level).padStart(2,'0')}</p>
      <div className="loading-track" aria-hidden="true"><span/></div>
      <p className="loading-status" role="status">{ready?'Hồ sơ đã sẵn sàng':'Đang tải hồ sơ…'}</p>
    </section>
  </TerminalDialog>
}

export function CountUp({value,format=Math.round}:{value:number;format?:(value:number)=>string|number}) {
  const [shown,setShown] = useState(value)
  useEffect(()=>{
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {setShown(value);return}
    const started=performance.now()
    let frame=0
    function step(now:number) {
      const progress=Math.min(1,(now-started)/470)
      setShown(value*(1-(1-progress)**3))
      if (progress<1) frame=requestAnimationFrame(step)
    }
    setShown(0);frame=requestAnimationFrame(step)
    return ()=>cancelAnimationFrame(frame)
  },[value])
  return <span className="count-up" aria-label={String(format(value))}>{format(shown)}</span>
}

export function RankMedal({grade}:{grade:string}) {
  return <div className="result-medal" data-rank={grade} role="img" aria-label={`Hạng ${grade}`}>
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="49" className="medal-ring"/>
      <circle cx="60" cy="60" r="41" className="medal-dashes"/>
      {grade==='S' && <path className="medal-points" d="M3 60h.1M117 60h.1M31 16h.1M89 16h.1M31 104h.1M89 104h.1"/>}
      <path d="M60 23 93 35 87 73Q78 89 60 99 42 89 33 73L27 35Z" className="medal-shield"/>
    </svg>
    <span aria-hidden="true">{grade}</span>
  </div>
}
