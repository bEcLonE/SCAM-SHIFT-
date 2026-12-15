import { useNotification } from '../ui/notifications'
import { AiEvidenceDesigner } from '../evidence/ai-evidence-designer'
import { loadApprovedOfficialCases, removeApprovedFromOfficial } from './approved-cases'
import type { ApprovedOfficialCase } from './approved-cases'
import { ApprovedCasePlay } from './approved-play'
import type { Account } from '../ui/auth'
import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { Status, Case } from '../game/cases'
import type { Finding } from '../game/scoring'
import { Icon, Portrait, RankMedal, CountUp, AnimatedProgress, EvidenceToast } from '../ui/presentation'
import { Notebook, statuses } from '../game/investigation'
import { EvidencePreview } from '../evidence/evidence-preview'
import { authoringToolKinds, emptyCase, loadCustomCases, newId, parseCase, scoreCustom, customKey, toolKinds, toolNames, upsertCustomCase, validateCase } from './custom-cases'
import type { CustomCase, CustomClaim, CustomDocument, CustomSubmission, ToolKind } from './custom-cases'
import { fields, ToolCollection, evidenceFor, toolFor } from '../evidence/tool-templates'
import '../styles/custom-mode.css'

type View='library'|'editor'|'play'|'report'
type LibraryFilter='all'|'ready'|'draft'
function FolderIcon(){return <svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10V7a2 2 0 0 1 2-2h7l3 3h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10Z"/><path d="M4 12h24M9 17h14M9 21h10"/></svg>}
const steps=['Bối cảnh','Lời khẳng định','Bằng chứng','Kết luận & chấm điểm','Kiểm tra & chơi thử']
const answers:Record<Exclude<Status,'UNASSESSED'>,string>={CONFIRMED:'Đã xác thực',REFUTED:'Bị bác bỏ',INCONCLUSIVE:'Chưa đủ căn cứ'}
const decisionText=(c:CustomCase,id:string)=>c.decisionOptions.find(option=>option.id===id)?.text||'Chưa chọn'
function notebookCase(c:CustomCase):Case {
  return {title:c.title,topic:c.topic,level:1,name:c.reporter,age:0,job:'',time:'',report:c.report,request:c.request,
    questions:[],tools:[...new Set(c.documents.map(doc=>toolFor(doc.templateType)))],
    evidence:Object.fromEntries(c.documents.map(doc=>[doc.id,evidenceFor(doc)])),
    claims:c.claims.map(claim=>({text:claim.text,status:claim.answer||'UNASSESSED',sources:claim.sets.flat()})),
    verdict:'VERIFY',lesson:c.conclusion}
}
const blankFinding=():Finding=>({status:'UNASSESSED',sources:[],reason:''})
export function CustomMode({account=null,onBack,initialView='library'}:{account?:Account|null;onBack:()=>void;initialView?:'library'|'editor'}) {
  const [items,setItems]=useState(loadCustomCases)
  const [approvedList,setApprovedList]=useState<ApprovedOfficialCase[]>(loadApprovedOfficialCases)
  const [approvedTrial,setApprovedTrial]=useState<ApprovedOfficialCase|null>(null)
  const [repoTab,setRepoTab]=useState<'trial'|'official'>('trial')
  const [view,setView]=useState<View>(initialView)
  const [libraryFilter,setLibraryFilter]=useState<LibraryFilter>('all')
  const [libraryQuery,setLibraryQuery]=useState('')
  const [current,setCurrent]=useState<CustomCase|null>(()=>initialView==='editor'?emptyCase():null)
  const [step,setStep]=useState(0)
  const setNotice=useNotification()
  const [dirty,setDirty]=useState(false)
  const [activeClaim,setActiveClaim]=useState(0)
  const [playTool,setPlayTool]=useState<ToolKind|null>(null)
  const [found,setFound]=useState<string[]>([])
  const [toast,setToast]=useState<{id:string;title:string}|null>(null)
  const [findings,setFindings]=useState<Finding[]>([])
  const [verdict,setVerdict]=useState('')
  const [submission,setSubmission]=useState<CustomSubmission|null>(null)
  const [openAnswer,setOpenAnswer]=useState<string|null>(null)
  const importRef=useRef<HTMLInputElement>(null)
  const editVersion=useRef(1)
  useEffect(()=>{try{localStorage.setItem(customKey,JSON.stringify(items))}catch{setNotice('Không thể lưu màn chơi trong trình duyệt này.','error')}},[items])
  useEffect(()=>{if(!toast)return;const timer=window.setTimeout(()=>setToast(null),2200);return()=>window.clearTimeout(timer)},[toast])
  function update(change:(c:CustomCase)=>CustomCase) {
    if(!current)return
    const next={...change(current),version:editVersion.current,updatedAt:new Date().toISOString()}
    setCurrent(next)
    setDirty(true)
  }
  function begin(c:CustomCase) {setCurrent(c);setDirty(false);editVersion.current=c.version+(c.latest?.version===c.version?1:0);setStep(0);setNotice('');setView('editor')}
  function create() {begin(emptyCase())}
  function save(c:CustomCase) {
    setItems(all=>upsertCustomCase(all,c))
  }
  function saveDraft(){if(!current)return;save(current);setDirty(false);setNotice('Đã lưu màn chơi trong kho.')}
  function play(c:CustomCase) {
    const errors=validateCase(c)
    if(errors.length){setCurrent(c);setStep(errors[0].step);setNotice(errors.map(e=>e.message).join(' '),'error');setView('editor');return}
    save(c)
    setCurrent(c);setDirty(false);setFound([]);setToast(null);setFindings(c.claims.map(blankFinding));setActiveClaim(0);setPlayTool(null);setVerdict('');setSubmission(null);setView('play')
  }
  function exportCase(c:CustomCase) {
    const errors=validateCase(c)
    if(errors.length){begin(c);setStep(errors[0].step);setNotice(errors.map(e=>e.message).join(' '),'error');return}
    const {latest:_,...portable}=c
    const blob=new Blob([JSON.stringify(portable,null,2)],{type:'application/json'})
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`${c.title.trim().replace(/[^\p{L}\p{N}-]+/gu,'-')||'scam-shift'}.case.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  async function importCase(event:ChangeEvent<HTMLInputElement>) {
    const file=event.target.files?.[0];event.target.value='';if(!file)return
    try {
      if(file.size>1_000_000)throw Error('File vượt quá 1 MB.')
      const c=parseCase(JSON.parse(await file.text()))
      const copy={...c,latest:undefined}
      setItems(all=>upsertCustomCase(all,copy));setNotice(`Đã nhập ${copy.title||'bản nháp'}${items.some(item=>item.id===copy.id)?' và cập nhật màn cùng ID':''}.`)
    }catch(error){setNotice(error instanceof Error?error.message:'Không thể đọc file.','error')}
  }
  function remove(c:CustomCase){if(window.confirm(`Xóa màn “${c.title||'Chưa đặt tên'}”?`))setItems(all=>all.filter(item=>item.id!==c.id))}
  if(approvedTrial) return <ApprovedCasePlay caseData={approvedTrial.data} onBack={()=>{
    setApprovedTrial(null)
    window.scrollTo(0,0)
  }}/>
  if(view==='library'){
    const readyCount=items.filter(c=>!validateCase(c).length).length
    const visible=items.filter(c=>{
      const ready=!validateCase(c).length
      return (libraryFilter==='all'||(libraryFilter==='ready')===ready) &&
        `${c.title} ${c.topic} ${c.author}`.toLocaleLowerCase('vi').includes(libraryQuery.trim().toLocaleLowerCase('vi'))
    })
    return <main className="custom-mode custom-library"><div className="custom-heading"><div><small>CASE CREATOR / KHO MÀN CỦA TÔI</small><h1>{repoTab==='trial'?'Kho màn chơi thử':'Kho màn chính'}</h1></div><button onClick={onBack}>← Bảng hồ sơ</button></div>
      <div className="custom-repo-tabs" role="tablist" aria-label="Chọn kho màn chơi">
        <button type="button" role="tab" aria-selected={repoTab==='trial'} className={repoTab==='trial'?'selected':''} onClick={()=>setRepoTab('trial')}>Kho màn chơi thử <span>{items.length}</span></button>
        <button type="button" role="tab" aria-selected={repoTab==='official'} className={repoTab==='official'?'selected':''} onClick={()=>{setApprovedList(loadApprovedOfficialCases());setRepoTab('official')}}>Kho màn chính <span>{approvedList.length}</span></button>
      </div>
      {repoTab==='official'?<>
        <div className="custom-cards">{approvedList.map((entry,index)=>{const c=entry.data;return <article key={entry.caseId} className="custom-card" style={{animationDelay:`${Math.min(index,8)*50}ms`}}>
          <div className="custom-card-head"><span className="custom-folder-icon"><FolderIcon/></span><div className="custom-card-file"><small>HỒ SƠ {String(index+1).padStart(2,'0')}</small><span>Phiên bản {c.version}</span></div><span className="custom-card-badge ready">Đã phê duyệt</span></div>
          <h2>{c.title||'Màn chưa đặt tên'}</h2><p className="custom-card-author"><Icon name="directory"/>{c.author||'Chưa có tác giả'}</p>
          <div className="custom-card-stats"><div><Icon name="check"/><strong>{c.claims.length}</strong><span>Nhận định</span></div><div><Icon name="document"/><strong>{c.documents.length}</strong><span>Tài liệu</span></div></div>
          <div className="custom-card-last"><span>Phê duyệt bởi</span><strong>{entry.approvedBy}</strong></div>
          <div className="custom-card-actions"><button className="primary" onClick={()=>{setApprovedTrial(entry);window.scrollTo(0,0)}}>▷ &nbsp;Chơi thử</button>{account?.role==='admin'&&<button onClick={()=>{if(!window.confirm(`Gỡ “${c.title}” khỏi kho màn chính?`))return;const res=removeApprovedFromOfficial(account,entry.caseId);if(res.ok){setApprovedList(res.list);setNotice(`Đã gỡ “${c.title}” khỏi kho màn chính.`)}else setNotice(res.error,'error')}}>Gỡ</button>}</div>
        </article>})}</div>
        {!approvedList.length&&<p className="custom-library-empty">Chưa có màn chơi nào được Quản trị viên phê duyệt lên kho màn chính.</p>}
      </>:<>
      <div className="custom-library-bar"><div className="custom-library-filters" role="group" aria-label="Lọc màn chơi">
        <button className={libraryFilter==='all'?'selected':''} aria-pressed={libraryFilter==='all'} onClick={()=>setLibraryFilter('all')}>Tất cả <span>{items.length}</span></button>
        <button className={libraryFilter==='ready'?'selected':''} aria-pressed={libraryFilter==='ready'} onClick={()=>setLibraryFilter('ready')}>Đủ dữ liệu <span>{readyCount}</span></button>
        <button className={libraryFilter==='draft'?'selected':''} aria-pressed={libraryFilter==='draft'} onClick={()=>setLibraryFilter('draft')}>Bản nháp <span>{items.length-readyCount}</span></button></div>
        <div className="custom-library-tools"><button className="primary" onClick={()=>create()}>+ Tạo màn chơi mới</button><button onClick={()=>importRef.current?.click()}>Nhập .case.json</button><input hidden ref={importRef} type="file" accept=".json,.case.json" onChange={importCase}/><label className="custom-library-search"><span aria-hidden="true">⌕</span><input value={libraryQuery} onChange={e=>setLibraryQuery(e.target.value)} placeholder="Tìm màn chơi..." aria-label="Tìm màn chơi"/></label></div></div>
      <div className="custom-cards" key={libraryFilter}>{visible.map((c,index)=>{const ready=!validateCase(c).length;return <article key={c.id} className="custom-card" style={{animationDelay:`${Math.min(index,8)*50}ms`}}>
        <div className="custom-card-head"><span className="custom-folder-icon"><FolderIcon/></span><div className="custom-card-file"><small>HỒ SƠ {String(items.indexOf(c)+1).padStart(2,'0')}</small><span>Phiên bản {c.version}</span></div><span className={`custom-card-badge ${ready?'ready':'draft'}`}>{ready?'Đủ dữ liệu':'Bản nháp'}</span></div>
        <h2>{c.title||'Màn chưa đặt tên'}</h2><p className="custom-card-author"><Icon name="directory"/>{c.author||'Chưa có tác giả'}</p>
        <div className="custom-card-stats"><div><Icon name="check"/><strong>{c.claims.length}</strong><span>Nhận định</span></div><div><Icon name="document"/><strong>{c.documents.length}</strong><span>Tài liệu</span></div></div>
        <div className="custom-card-last"><span>Chơi thử gần nhất</span><strong>{c.latest?`${c.latest.score}/100${c.latest.version!==c.version?' · bản cũ':''}`:'Chưa chơi'}</strong></div>
        <div className="custom-card-actions"><button className="primary" disabled={!ready} onClick={()=>play(c)}>▷ &nbsp;Chơi thử</button><button onClick={()=>begin(c)}>✎ &nbsp;Chỉnh sửa</button><details className="custom-card-menu"><summary aria-label={`Thêm tùy chọn cho ${c.title||'màn chưa đặt tên'}`}>•••</summary><div><button disabled={!ready} onClick={event=>{exportCase(c);event.currentTarget.closest('details')?.removeAttribute('open')}}>↓ &nbsp;Xuất JSON</button><button className="danger" onClick={event=>{remove(c);event.currentTarget.closest('details')?.removeAttribute('open')}}>✕ &nbsp;Xóa màn</button></div></details></div>
      </article>})}</div>
      {!visible.length&&<p key={libraryFilter} className="custom-library-empty">{items.length?'Không tìm thấy màn phù hợp.':'Kho chưa có màn chơi. Chọn “Tạo màn chơi” để bắt đầu.'}</p>}
      </>}</main>
  }
  if(!current)return null
  const completedClaims=current.claims.filter(c=>c.answer&&c.explanation.trim()&&c.sets.some(s=>s.length)).length
  const claimProgress=current.claims.length?Math.round(completedClaims/current.claims.length*100):0
  if(view==='editor')return <main className="custom-mode custom-editor"><div className="custom-heading"><div><small>CASE CREATOR / PHIÊN BẢN {current.version}</small><h1>{current.title||'Tạo màn chơi'}</h1><span className="custom-save-state">{items.some(item=>item.id===current.id)?dirty?'Thay đổi chưa lưu':'Đã lưu trong kho':'Chưa lưu trong kho'}</span></div><button onClick={()=>{if((dirty||(!items.some(item=>item.id===current.id)&&current.title.trim()))&&!window.confirm('Thay đổi chưa lưu sẽ bị bỏ. Quay về kho màn?'))return;setView('library')}}>← Kho màn của tôi</button></div>
    <div className="custom-editor-layout"><nav aria-label="Các bước tạo màn">{steps.map((label,i)=><button key={label} className={step===i?'selected':''} aria-current={step===i?'step':undefined} onClick={()=>{setStep(i);setNotice('')}}><span aria-hidden="true">{i+1}</span>{label}</button>)}</nav>
      <div className={`custom-step${step===3?' custom-step-four':''}`}>
        <progress className="studio-progress" aria-label="Vị trí trong quy trình tạo màn" value={step+1} max={steps.length}/>
        {step===3?<header className="custom-four-heading"><div><small>BƯỚC 04 / 05</small><h2>Kết luận & chấm điểm</h2><p>Thiết lập đáp án, căn cứ và cách xử lý phù hợp cho vụ việc.</p></div><small>HỒ SƠ {String(Math.max(1,items.findIndex(c=>c.id===current.id)+1)).padStart(2,'0')}</small></header>:<><small>BƯỚC {String(step+1).padStart(2,'0')} / 05</small><h2>{steps[step]}</h2></>}
        {step===0&&<>
          <fieldset className="studio-section custom-form">
            <legend>Thông tin màn chơi</legend>
            {([
              ['title','Tên màn chơi','Ví dụ: Thông báo học bổng'],
              ['author','Tên người tạo',''],
              ['topic','Chủ đề',''],
              ['reporter','Tên nhân vật','']
            ] as const).map(([key,label,placeholder])=><label key={key}>{label}<input value={current[key]} placeholder={placeholder} onChange={e=>update(c=>({...c,[key]:e.target.value}))}/></label>)}
          </fieldset>
          <fieldset className="studio-section custom-form">
            <legend>Tình huống và yêu cầu</legend>
            {([
              ['report','Lời trình báo hoặc mô tả tình huống'],
              ['request','Yêu cầu hỗ trợ']
            ] as const).map(([key,label])=><label key={key}>{label}<textarea value={current[key]} onChange={e=>update(c=>({...c,[key]:e.target.value}))}/></label>)}
          </fieldset>
        </>}
        {step===1&&<><p>Mỗi lời khẳng định là một thông tin cụ thể người chơi cần kiểm chứng. Đáp án được thiết lập ở bước 04.</p>
          {current.claims.map((claim,i)=><div className="custom-entry" key={claim.id}><label>Lời khẳng định {i+1}<textarea value={claim.text} onChange={e=>update(c=>({...c,claims:c.claims.map(x=>x.id===claim.id?{...x,text:e.target.value}:x)}))}/></label><button onClick={()=>update(c=>({...c,claims:c.claims.filter(x=>x.id!==claim.id)}))}>Xóa</button></div>)}
          <button onClick={()=>update(c=>({...c,claims:[...c.claims,{id:newId(),text:'',answer:'',sets:[[]],explanation:''}]}))}>+ Thêm lời khẳng định</button></>}
        {step===2&&<><p>Đối chiếu với: {current.claims.map((c,i)=>`${i+1}. ${c.text||'Chưa nhập'}`).join(' · ')||'Chưa có lời khẳng định'}</p>
          {current.documents.map(doc=><article className="custom-entry studio-evidence-card" data-template={doc.designMode==='ai'?'ai':doc.templateType} key={doc.id}><header className="custom-entry-heading"><div className="studio-evidence-title"><small>{doc.id} · {doc.designMode==='ai'?'Giao diện AI':toolNames[doc.templateType]}</small><h3>{doc.title||'Tài liệu mới'}</h3></div>{doc.designMode!=='ai'&&<EvidencePreview doc={evidenceFor(doc)} label="Xem trước"/>}<button onClick={()=>{
            const affected=current.claims.filter(claim=>claim.sets.some(set=>set.includes(doc.id))).map(claim=>claim.text)
            if(affected.length&&!window.confirm(`Tài liệu này là căn cứ của: ${affected.join('; ')}. Xóa và chỉnh lại đáp án?`))return
            update(c=>({...c,documents:c.documents.filter(x=>x.id!==doc.id),claims:c.claims.map(claim=>({...claim,sets:claim.sets.map(set=>set.filter(id=>id!==doc.id))}))}))
          }}>Xóa</button></header><div className="ai-method-picker" role="group" aria-label="Phương thức tạo bằng chứng"><button aria-pressed={doc.designMode!=='ai'} onClick={()=>changeDoc(doc.id,d=>({...d,designMode:'template',aiLayout:undefined}))}>Sử dụng mẫu giao diện có sẵn</button><button aria-pressed={doc.designMode==='ai'} onClick={()=>changeDoc(doc.id,d=>({...d,designMode:'ai',templateType:'document'}))}>Thiết kế giao diện với AI</button></div>
            {doc.designMode==='ai'?<AiEvidenceDesigner doc={doc} onChange={next=>changeDoc(doc.id,()=>next)} onSave={layout=>{const next={...current,documents:current.documents.map(d=>d.id===doc.id?{...d,aiLayout:layout}:d),version:editVersion.current,updatedAt:new Date().toISOString()};setCurrent(next);save(next);setDirty(false)}}/>:<><label>Tên tài liệu<input value={doc.title} onChange={e=>changeDoc(doc.id,d=>({...d,title:e.target.value}))}/></label>
            <label>Loại công cụ<select value={doc.templateType} onChange={e=>changeDoc(doc.id,d=>({...d,templateType:e.target.value as ToolKind,data:{},messages:e.target.value==='chat'?[{sender:'',time:'',body:''}]:undefined}))}>
              {!authoringToolKinds.some(kind=>kind===doc.templateType)&&<option value={doc.templateType}>{toolNames[doc.templateType]} (mẫu cũ)</option>}
              {authoringToolKinds.map(kind=><option key={kind} value={kind}>{toolNames[kind]}</option>)}
            </select></label>
            {fields[doc.templateType].map(field=><label key={field.key}>{field.label}{field.multi?<textarea value={doc.data[field.key]||''} onChange={e=>changeDoc(doc.id,d=>({...d,data:{...d.data,[field.key]:e.target.value}}))}/>:<input value={doc.data[field.key]||''} onChange={e=>changeDoc(doc.id,d=>({...d,data:{...d.data,[field.key]:e.target.value}}))}/>}</label>)}
            {doc.templateType==='chat'&&<><h3>Tin nhắn</h3>{doc.messages?.map((message,m)=><div className="custom-message-fields" key={m}><input aria-label="Người gửi" placeholder="Người gửi" value={message.sender} onChange={e=>changeMessage(doc.id,m,'sender',e.target.value)}/><input aria-label="Thời gian" placeholder="Thời gian" value={message.time} onChange={e=>changeMessage(doc.id,m,'time',e.target.value)}/><textarea aria-label="Nội dung tin nhắn" placeholder="Nội dung tin nhắn" value={message.body} onChange={e=>changeMessage(doc.id,m,'body',e.target.value)}/><button onClick={()=>changeDoc(doc.id,d=>({...d,messages:d.messages?.filter((_,i)=>i!==m)}))}>Xóa tin</button></div>)}
              <button onClick={()=>changeDoc(doc.id,d=>({...d,messages:[...(d.messages||[]),{sender:'',time:'',body:''}]}))}>+ Thêm tin nhắn</button></>}
          </>}</article>)}<button onClick={()=>update(c=>({...c,documents:[...c.documents,{id:`E${String(Math.max(0,...c.documents.map(d=>Number(d.id.slice(1))||0))+1).padStart(2,'0')}`,title:'',templateType:'email',data:{}}]}))}>+ Thêm tài liệu</button></>}
        {step===3&&<><div className="custom-claim-progress"><span className="custom-progress-check" aria-hidden="true">✓</span><div><strong>Đã hoàn thành {completedClaims}/{current.claims.length} lời khẳng định</strong><div className="custom-progress-track" role="progressbar" aria-label="Tiến độ thiết lập lời khẳng định" aria-valuenow={completedClaims} aria-valuemin={0} aria-valuemax={current.claims.length||1}><span style={{width:`${claimProgress}%`}}/></div></div><span>{claimProgress===100?'Hoàn tất':'Đang thiết lập'}<br/>{claimProgress}%</span></div>
          <div className="custom-four-section-title"><span>ĐÁP ÁN & CĂN CỨ</span><span>{String(current.claims.length).padStart(2,'0')} lời khẳng định</span></div>
          {current.claims.map((claim,i)=>{const complete=!!(claim.answer&&claim.explanation.trim()&&claim.sets.some(s=>s.length));const sourceCount=new Set(claim.sets.flat()).size;const expanded=openAnswer===claim.id;return <div className="custom-claim-card" key={claim.id}><div className="custom-claim-paper"><div className="custom-claim-paper-top"><span>LỜI KHẲNG ĐỊNH {String(i+1).padStart(2,'0')}</span><span className={complete?'is-complete':''}>{complete?'✓ Đã thiết lập':'Chưa hoàn thành'}</span></div><h3>{claim.text||'Chưa nhập lời khẳng định'}</h3><div className="custom-claim-paper-bottom"><span>{claim.answer?answers[claim.answer]:'Chưa chọn đáp án'} · {sourceCount} tài liệu căn cứ</span><button aria-expanded={expanded} onClick={()=>setOpenAnswer(expanded?null:claim.id)}>{expanded?'Thu gọn ↑':complete?'Chỉnh sửa đáp án ↓':'Thiết lập đáp án ↓'}</button></div></div>
            {expanded&&<div className="custom-claim-editor"><label>Đáp án<select value={claim.answer} onChange={e=>changeClaim(claim.id,x=>({...x,answer:e.target.value as CustomClaim['answer']}))}><option value="">Chọn đáp án</option>{Object.entries(answers).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
              {claim.sets.map((set,k)=><fieldset key={k}><legend>Phương án căn cứ {k+1}</legend>{current.documents.map(doc=><label className="custom-checkbox" key={doc.id}><input type="checkbox" checked={set.includes(doc.id)} onChange={()=>changeClaim(claim.id,x=>({...x,sets:x.sets.map((s,j)=>j===k?s.includes(doc.id)?s.filter(id=>id!==doc.id):[...s,doc.id]:s)}))}/>{doc.id} · {doc.title||'Chưa đặt tên'}</label>)}
                {claim.sets.length>1&&<button onClick={()=>changeClaim(claim.id,x=>({...x,sets:x.sets.filter((_,j)=>j!==k)}))}>Xóa phương án</button>}</fieldset>)}
              <button onClick={()=>changeClaim(claim.id,x=>({...x,sets:[...x.sets,[]]}))}>+ Phương án căn cứ khác</button>
              <label>Giải thích đáp án<textarea value={claim.explanation} onChange={e=>changeClaim(claim.id,x=>({...x,explanation:e.target.value}))}/></label></div>}
          </div>})}<div className="custom-decision-section"><h3>Quyết định xử lý</h3><p>Viết các phương án để người chơi cân nhắc. Đánh dấu một đáp án phù hợp.</p>
            {current.decisionOptions.map((option,i)=><div className={`custom-decision-row${current.correctDecisionId===option.id?' is-correct':''}`} key={option.id}>
              <input type="radio" name="correct-decision" aria-label={`Chọn phương án ${i+1} làm đáp án chuẩn`} checked={current.correctDecisionId===option.id} onChange={()=>update(c=>({...c,correctDecisionId:option.id}))}/>
              <input type="text" aria-label={`Nội dung phương án ${i+1}`} value={option.text} placeholder={`Phương án ${i+1}`} onChange={e=>update(c=>({...c,decisionOptions:c.decisionOptions.map(x=>x.id===option.id?{...x,text:e.target.value}:x)}))}/>
              {current.correctDecisionId===option.id&&<span className="custom-decision-badge">✓ Đáp án chuẩn</span>}
              {current.decisionOptions.length>2&&<button className="custom-decision-remove" aria-label={`Xóa phương án ${i+1}`} onClick={()=>update(c=>({...c,decisionOptions:c.decisionOptions.filter(x=>x.id!==option.id),correctDecisionId:c.correctDecisionId===option.id?'':c.correctDecisionId}))}>×</button>}
            </div>)}
            {current.decisionOptions.length<12&&<button onClick={()=>update(c=>({...c,decisionOptions:[...c.decisionOptions,{id:newId(),text:''}]}))}>+ Thêm phương án xử lý</button>}
            <div className="custom-decision-notes"><label>Giải thích kết luận chung<textarea value={current.conclusion} onChange={e=>update(c=>({...c,conclusion:e.target.value}))}/></label><label>Hướng dẫn người dân<textarea value={current.guidance} onChange={e=>update(c=>({...c,guidance:e.target.value}))}/></label></div></div></>}
        {step===4&&<>{validateCase(current).length?<ul className="custom-errors">{validateCase(current).map((e,i)=><li key={i}><button onClick={()=>setStep(e.step)}>{e.message} → Chỉnh sửa bước {e.step+1}</button></li>)}</ul>:<div role="status" className="custom-ready-state"><span className="custom-ready-icon" aria-hidden="true">✓</span><div><strong>Sẵn sàng chơi thử</strong><p>Màn chơi đã đủ dữ liệu. Bạn có thể chơi thử hoặc xuất JSON bên dưới.</p></div></div>}</>}
        <div className="custom-actions custom-step-nav"><button disabled={step===0} onClick={()=>setStep(step-1)}>Quay lại</button><button onClick={saveDraft}>Lưu màn chơi</button>{step<4?<button className="primary" onClick={()=>{setStep(step+1);setNotice('')}}>Tiếp theo</button>:<><button className="primary" disabled={!!validateCase(current).length} onClick={()=>play(current)}>Chơi thử</button><button disabled={!!validateCase(current).length} onClick={()=>exportCase(current)}>Xuất màn chơi</button></>}</div>
      </div></div></main>
  function changeDoc(id:string,change:(d:CustomDocument)=>CustomDocument){update(c=>({...c,documents:c.documents.map(d=>d.id===id?change(d):d)}))}
  function changeClaim(id:string,change:(c:CustomClaim)=>CustomClaim){update(c=>({...c,claims:c.claims.map(x=>x.id===id?change(x):x)}))}
  function changeMessage(id:string,index:number,key:'sender'|'time'|'body',value:string){changeDoc(id,d=>({...d,messages:d.messages?.map((m,i)=>i===index?{...m,[key]:value}:m)}))}

  if(view==='play'){
    const kinds=toolKinds.filter(kind=>current.documents.some(doc=>doc.templateType===kind))
    const game=notebookCase(current)
    function collect(id:string){if(found.includes(id))return;setFound(v=>v.includes(id)?v:[...v,id]);setToast({id,title:game.evidence[id]?.title||id})}
    function editFinding(next:Finding){setFindings(v=>v.map((f,i)=>i===activeClaim?next:f))}
    const currentVersion=current.version
    function submit(){if(!verdict)return;const s:CustomSubmission={findings,verdict,found};setSubmission(s);setItems(all=>upsertCustomCase(all,{...current!,latest:{version:currentVersion,score:scoreCustom(current!,s).total,submission:s}}));setView('report')}
    return <main className="custom-mode custom-play"><div className="custom-heading"><div><small>MÀN TỰ TẠO / {current.topic}</small><h1>{current.title}</h1></div><button onClick={()=>setView('library')}>← Kho màn</button></div>
      <div className="workspace custom-workspace"><section className="panel reception paper"><div className="panel-heading">PHIẾU TIẾP NHẬN</div><div className="panel-body"><small>{current.id} · {current.author}</small><h2>{current.title}</h2><div className="person"><Portrait index={0}/><div><strong>{current.reporter}</strong><p>{current.topic}</p></div></div><h3>Lời trình báo</h3><p className="quote">{current.report}</p><h3>Yêu cầu hỗ trợ</h3><p>{current.request}</p></div></section>
        <section className="panel investigation"><div className="panel-heading">BÀN ĐIỀU TRA <span>{current.documents.length} tài liệu</span></div><div className="tool-bar">{kinds.map(kind=><button key={kind} aria-pressed={kind===playTool} className={kind===playTool?'selected':''} onClick={()=>setPlayTool(kind)}><Icon name={kind==='sms'||kind==='chat'?'phone':kind}/> {toolNames[kind]}</button>)}</div>
          <div className="panel-scroll investigation-body"><div className="tool-area">{playTool?<ToolCollection key={playTool} documents={current.documents.filter(d=>d.templateType===playTool)} found={found} onCollect={collect}/>:<div className="idle"><div className="terminal-radar" aria-hidden="true"><Icon name="shield"/></div><small>INVESTIGATION TERMINAL</small><h2>Ứng dụng điều tra</h2><p>Chọn một công cụ để mở hồ sơ liên quan.</p></div>}</div>
            {!!found.length&&<details className="evidence"><summary>Tài liệu đã thu thập ({found.length})</summary>{found.map(id=>{const doc=game.evidence[id];return doc&&<EvidencePreview key={id} doc={doc} label={`${id} · ${doc.title}`} row/>})}</details>}</div></section>
        <section className="panel claims"><div className="panel-heading">SỔ TAY KIỂM CHỨNG</div><div className="panel-body"><Notebook game={game} found={found} findings={findings} active={activeClaim} onSelect={setActiveClaim} onEdit={editFinding} titleOverride={current.title}/></div>
          <div className="handoff"><label>Quyết định xử lý<select value={verdict} onChange={e=>setVerdict(e.target.value)}><option value="">Chọn cách xử lý</option>{current.decisionOptions.map(option=><option key={option.id} value={option.id}>{option.text}</option>)}</select></label><button className="primary full" disabled={!verdict} onClick={submit}>Nộp báo cáo</button></div>
        </section></div>{toast&&<EvidenceToast key={toast.id} id={toast.id} title={toast.title}/>}</main>
  }
  if(view==='report'&&submission){
    const score=scoreCustom(current,submission)
    const grade=score.total>=90?'S':score.total>=80?'A':score.total>=65?'B':score.total>=50?'C':'D'
    const docName=(id:string)=>current.documents.find(doc=>doc.id===id)?.title||id
    return <main className="interstitial report aar case-report custom-report"><article className="report-file">
      <section className="aar-overview report-paper" aria-label="Tóm tắt vụ việc">
        <span className="case-completed-stamp"><span>CASE</span> <span>COMPLETED</span></span>
        <div className="aar-title"><div><div className="eyebrow">MÀN TỰ TẠO / BÁO CÁO SAU XỬ LÝ · PHIÊN BẢN {current.version}</div><h1>{current.title}</h1></div></div>
        <div className="report-result"><div className="report-decision"><h2><Icon name="document"/>Bạn chọn</h2><p>{decisionText(current,submission.verdict)}</p></div>
          <div className="report-rank"><RankMedal grade={grade}/><div className="aar-rating"><strong><CountUp value={score.total}/><small>/100</small></strong></div></div>
          <div className="report-decision"><h2><Icon name="shield"/>Phương án phù hợp</h2><p>{decisionText(current,current.correctDecisionId)}</p></div></div>
        <div className="report-fact"><h2><Icon name="mail"/>Tình huống</h2><p>{current.report}</p></div>
        <div className="report-fact"><h2><Icon name="directory"/>Kết luận vụ việc</h2><p>{current.conclusion}</p></div>
        <dl className="score-strip"><div><dt><Icon name="document"/>Cách xử lý</dt><dd>{score.decision}/20</dd><AnimatedProgress label="Điểm cách xử lý" value={score.decision} max={20}/></div>
          <div><dt><Icon name="shield"/>Kiểm chứng</dt><dd>{score.verification}/50</dd><AnimatedProgress label="Điểm kiểm chứng" value={score.verification} max={50}/></div>
          <div><dt><Icon name="directory"/>Điều tra</dt><dd>{score.investigation}/30</dd><AnimatedProgress label="Điểm điều tra" value={score.investigation} max={30}/></div></dl>
        <p className="report-coverage">Đã thu thập {submission.found.length}/{current.documents.length} tài liệu.</p>
      </section>
      <section className="aar-claims"><header className="claim-report-heading"><h2>Phân tích từng lời khẳng định</h2></header><div className="claim-report-list">
        {current.claims.map((claim,i)=>{const detail=score.detail[i], finding=submission.findings[i]||blankFinding()
          const state=finding.status==='UNASSESSED'?'skipped':finding.status!==claim.answer?'wrong':detail.matched?'full':'partial'
          const outcome=state==='full'?'Đúng và đủ căn cứ':state==='wrong'?'Nhận định sai':state==='partial'?'Đúng, cần xem lại căn cứ':'Chưa nhận định'
          return <details className="aar-claim claim-report-card" data-result={state} key={claim.id}><summary><span className="claim-report-number">{String(i+1).padStart(2,'0')}</span><span><strong>{claim.text}</strong><small><Icon name={state==='full'?'check':state==='wrong'?'cross':'warning'}/>{outcome}</small></span><span className="claim-report-total"><b>{detail.answer+detail.evidence}/{detail.answerMax+detail.evidenceMax}</b><small>điểm</small></span></summary>
            <div className="aar-claim-body"><section className="claim-answer-panel" data-result={state}><div className="claim-answer-columns"><div><small>Nhận định của bạn</small><strong>{statuses[finding.status]}</strong></div><div><small>Nhận định phù hợp</small><strong>{statuses[claim.answer||'UNASSESSED']}</strong></div></div><p><Icon name={state==='full'?'check':'document'}/>{outcome}</p></section>
              <section className="claim-comparison"><h3><Icon name="document"/>Kết quả và cách đối chiếu</h3><p>{claim.explanation}</p><p>Căn cứ bạn chọn: {finding.sources.map(docName).join(', ')||'Chưa chọn'}</p><p>Căn cứ phù hợp: {claim.sets.filter(set=>set.length).map(set=>set.map(docName).join(' + ')).join(' hoặc ')}</p></section></div>
          </details>})}</div></section>
      <section className="aar-guidance"><h2><Icon name="shield"/>Hướng dẫn người dân</h2><p>{current.guidance}</p></section>
      <div className="toolbar"><button className="primary" onClick={()=>play(current)}>Chơi lại</button><button onClick={()=>setView('library')}>Kho màn của tôi</button><button onClick={()=>begin(current)}>Chỉnh sửa màn chơi</button></div>
    </article></main>
  }
  return null
}
