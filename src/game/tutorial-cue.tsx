import { Icon } from '../ui/presentation'
import { useEffect, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'

export function TutorialCue({step,children}:{step:number;children:ReactNode}) {
  const cue = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const bubble = cue.current
    return () => {
      if (!bubble || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const bounds = bubble.getBoundingClientRect()
      if (!bounds.width || !bounds.height || bounds.bottom <= 0 || bounds.top >= window.innerHeight) return

      // Keep the outgoing bubble visible briefly while the next step takes its place.
      const outgoing = bubble.cloneNode(true) as HTMLDivElement
      outgoing.removeAttribute('role')
      outgoing.setAttribute('aria-hidden','true')
      outgoing.classList.add('tutorial-cue-outgoing')
      Object.assign(outgoing.style,{top:`${bounds.top}px`,left:`${bounds.left}px`,width:`${bounds.width}px`})
      document.body.append(outgoing)
      const exit = outgoing.animate([
        {opacity:getComputedStyle(bubble).opacity,transform:'translateY(0) scale(1)'},
        {opacity:0,transform:'translateY(-5px) scale(.98)'}
      ],{duration:155,easing:'ease-in'})
      void exit.finished.then(() => outgoing.remove(), () => outgoing.remove())
    }
  },[])
  useEffect(() => {
    if (step === 1) return
    function reveal() {
      if (!document.querySelector('dialog[open]')) cue.current?.scrollIntoView({block:'nearest',inline:'nearest'})
    }
    const frame = requestAnimationFrame(reveal)
    document.addEventListener('close',reveal,true)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('close',reveal,true)
    }
  },[step])
  return <div className="tutorial-cue" role="status" ref={cue}>
    <span className="tutorial-cue-icon" aria-hidden="true"><Icon name="shield"/></span>
    <div><strong>Quản lý trung tâm · Bước {step}</strong><p>{children}</p></div>
  </div>
}
