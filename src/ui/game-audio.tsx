/// <reference types="vite/client" />
import { useEffect, useRef, useState } from 'react'
import { Icon } from './presentation'

const settingsKey='scam-shift.audio'
type Cue='boot'|'scan'|'click'|'tool'|'evidence'|'claim'|'complete'|'error'|'unlock'
const tones:Record<Cue,[number[],number,OscillatorType]> = {
  boot:[[147,220,330],.10,'triangle'],scan:[[610,760,610,920],.07,'sine'],
  click:[[430],.042,'triangle'],tool:[[560],.045,'sine'],
  evidence:[[440,660],.08,'sine'],claim:[[330],.035,'triangle'],
  complete:[[392,494,587],.12,'sine'],error:[[220,165],.14,'triangle'],unlock:[[523,659,784],.10,'sine']
}
const defaults={enabled:true,music:.26,effects:.65,loop:true}
const musicFiles={menu:'menu-ambient.mp3',investigation:'investigation-ambient.mp3'}
const level=(value:unknown,fallback:number)=>typeof value==='number' && Number.isFinite(value) ? Math.max(0,Math.min(1,value)) : fallback
function readAudio() {
  try {
    const saved=JSON.parse(localStorage.getItem(settingsKey) ?? 'null')
    if(saved && typeof saved.enabled==='boolean') return {
      enabled:saved.enabled,music:level(saved.music,defaults.music),
      effects:level(saved.effects,level(saved.volume,defaults.effects)),loop:saved.loop!==false
    }
  } catch { /* Local audio preferences are optional. */ }
  return defaults
}

export function useGameAudio(scene:keyof typeof musicFiles|null) {
  const [settings,setSettings]=useState(readAudio)
  const musicVolume=settings.music*(scene==='investigation'?.9:1)
  const context=useRef<AudioContext|null>(null)
  const effectsBus=useRef<GainNode|null>(null)
  const music=useRef<HTMLAudioElement>(null)
  const cuePlayed=useRef(false)

  function activate() {
    try {
      if (!context.current) {
        const ctx=new AudioContext()
        context.current=ctx
        effectsBus.current=ctx.createGain()
        effectsBus.current.connect(ctx.destination)
      }
      if (context.current.state==='suspended') void context.current.resume().catch(()=>{})
      return context.current
    } catch { return null }
  }
  function play(cue:Cue,delay=0) {
    if (!settings.enabled || settings.effects===0) return
    const ctx=activate()
    if(!ctx || !effectsBus.current) return
    const bus=effectsBus.current
    bus.gain.value=settings.effects
    cuePlayed.current=true
    const [frequencies,duration,type]=tones[cue]
    frequencies.forEach((frequency,index)=>{
      const osc=ctx.createOscillator(), gain=ctx.createGain()
      const time=ctx.currentTime+delay+index*duration*.78
      osc.type=type;osc.frequency.value=frequency
      gain.gain.setValueAtTime(.001,time)
      gain.gain.exponentialRampToValueAtTime(.30,time+.008)
      gain.gain.exponentialRampToValueAtTime(.001,time+duration)
      osc.connect(gain).connect(bus);osc.start(time);osc.stop(time+duration)
    })
  }
  useEffect(()=>{
    if(effectsBus.current) effectsBus.current.gain.value=settings.enabled?settings.effects:0
    try {localStorage.setItem(settingsKey,JSON.stringify(settings))} catch { /* Playback still works. */ }
  },[settings])
  useEffect(()=>{
    const track=music.current
    if(!track) return
    track.volume=musicVolume
    if(!scene){
      track.pause()
      track.currentTime=0
    } else if(!settings.enabled || musicVolume===0) track.pause()
    else if(!track.ended) void track.play().catch(()=>{})
  },[scene,settings.enabled,musicVolume])
  useEffect(()=>()=>{ if(context.current) void context.current.close().catch(()=>{}) },[])

  return {
    play,
    beginClick:()=>{
      cuePlayed.current=false
      const track=music.current
      if(scene && settings.enabled && musicVolume>0 && track?.paused && !track.ended) void track.play().catch(()=>{})
    },
    playClick:()=>{if(!cuePlayed.current) play('click')},
    controls:<><audio ref={music} src={scene ? import.meta.env.BASE_URL+'audio/'+musicFiles[scene] : undefined} preload="none" loop={settings.loop}/>
    <details className="audio-controls"><summary aria-label="Cài đặt âm thanh" title="Cài đặt âm thanh"><Icon name={settings.enabled?'audio':'muted'}/></summary>
      <div className="audio-popover">
        <button aria-pressed={settings.enabled} onClick={()=>{if(!settings.enabled) activate();setSettings({...settings,enabled:!settings.enabled})}}>{settings.enabled?'Tắt âm thanh':'Bật âm thanh'}</button>
        <label><span>Nhạc nền <output>{Math.round(100*settings.music)}%</output></span><input aria-label="Nhạc nền" type="range" min="0" max="100" value={Math.round(100*settings.music)} onChange={event=>setSettings({...settings,music:Number(event.target.value)/100})}/></label>
        <label><span>Hiệu ứng âm thanh <output>{Math.round(100*settings.effects)}%</output></span><input aria-label="Hiệu ứng âm thanh" type="range" min="0" max="100" value={Math.round(100*settings.effects)} onChange={event=>setSettings({...settings,effects:Number(event.target.value)/100})}/></label>
        <label className="audio-loop"><input type="checkbox" checked={settings.loop} onChange={event=>setSettings({...settings,loop:event.target.checked})}/>Lặp nhạc nền</label>
      </div></details></>
  }
}
