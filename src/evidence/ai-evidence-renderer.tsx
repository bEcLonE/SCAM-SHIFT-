import type { CSSProperties } from 'react'
import { evidenceAtoms, validateEvidenceLayout } from './ai-evidence'
import type { EvidenceInput, EvidenceLayout, LayoutNode } from './ai-evidence'
import '../styles/ai-evidence.css'

const icons={plane:'✈',document:'▤',user:'♙',clock:'◷',location:'⌖',receipt:'▥'}
export function DynamicEvidence({input,layout}:{input:EvidenceInput;layout:EvidenceLayout}){
  // Validate at the rendering boundary as well as on import.
  try{validateEvidenceLayout(layout,input)}catch(e){return <p role="alert">{e instanceof Error?e.message:'Giao diện không hợp lệ.'}</p>}
  const atoms=evidenceAtoms(input)
  function node(n:LayoutNode,key:string){
    const s=n.style||{},style:CSSProperties={backgroundColor:s.background,color:s.color,borderColor:s.borderColor,fontSize:s.fontSize,padding:s.padding,gap:s.gap,borderRadius:s.radius,textAlign:s.align,fontWeight:s.weight==='bold'?700:s.weight==='normal'?400:undefined,...(s.borderColor?{borderWidth:1,borderStyle:'solid'}:{}),...(n.type==='grid'?{gridTemplateColumns:`repeat(${s.columns||2},minmax(0,1fr))`}:{})}
    const text=n.ref?atoms[n.ref]:''
    let content
    if(n.children)content=n.children.map((child,i)=>node(child,`${key}.${i}`))
    else if(n.type==='field'){
      const split=text.indexOf(':');content=split>0?<><span className="ai-field-label">{text.slice(0,split+1)}</span><strong>{text.slice(split+1)}</strong></>:<strong>{text}</strong>
    }else if(n.type==='table')content=<div className="ai-table-scroll"><table><tbody>{n.rows?.map((row,i)=><tr key={i}>{row.map((id,j)=><td key={j}>{atoms[id]}</td>)}</tr>)}</tbody></table></div>
    else if(n.type==='icon')content=<span aria-hidden="true">{icons[n.icon!]}</span>
    else content=text
    return <div key={key} className={`ai-node ai-node-${n.type}`} style={style} {...(n.type==='heading'?{role:'heading','aria-level':3}:{})}>{content}</div>
  }
  return <div className="ai-evidence-renderer">{node(layout.root,'root')}</div>
}
