import { useEffect, useState } from 'react'
import './feature-board.css'

type FeatureId = 'cases' | 'create' | 'library' | 'review' | 'guide'
const captions:Record<FeatureId,{title:string;description:string}> = {
  cases:{title:'Bắt đầu điều tra',description:'Chọn màn và tiếp tục ca trực.'},
  create:{title:'Tạo màn chơi',description:'Thiết kế tình huống của riêng bạn.'},
  library:{title:'Kho màn chơi thử',description:'Chơi và chỉnh sửa các màn đã tạo.'},
  review:{title:'Đánh giá chéo',description:'Chọn màn chơi và đánh giá theo các tiêu chí.'},
  guide:{title:'Hướng dẫn',description:'Tìm hiểu cách chơi và các công cụ điều tra.'}
}

type FeatureBoardProps = {
  intro: boolean
  onIntroFinished: () => void
  onBack: () => void
  onCases: () => void
  onCreate: () => void
  onLibrary: () => void
  onReview: () => void
  onGuide: () => void
  reviewNotice: boolean
}

export function FeatureBoard({intro,onIntroFinished,onBack,onCases,onCreate,onLibrary,onReview,onGuide,reviewNotice}:FeatureBoardProps) {
  const [active,setActive]=useState<FeatureId|null>(null)
  useEffect(()=>{
    const handleKey=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();if(intro)onIntroFinished();else onBack()}}
    window.addEventListener('keydown',handleKey)
    return ()=>window.removeEventListener('keydown',handleKey)
  },[intro,onIntroFinished,onBack])
  const focusPiece=(id:FeatureId)=>({
    onPointerEnter:()=>setActive(id),onPointerLeave:()=>setActive(null),
    onFocus:()=>setActive(id),onBlur:()=>setActive(null)
  })
  const caption=captions[active??(reviewNotice?'review':'cases')]
  return <main className={`feature-page hub board-hub${intro?' board-arriving':''}`}>
    <div className="board-heading"><div><div className="board-caption">SCAM SHIFT / TRUNG TÂM ĐIỀU HÀNH</div><h2>Bảng hồ sơ điều tra</h2></div><span className="board-status">CA TRỰC / SẴN SÀNG</span></div>
    <div className="camera-stage" onAnimationEnd={event=>{if(intro&&event.target===event.currentTarget&&event.animationName==='camera-approach')onIntroFinished()}}>
      <div className="room" aria-hidden="true"/><div className="lamp" aria-hidden="true"><span className="lamp-shade"/><span className="lamp-bulb"/></div><div className="light-pool" aria-hidden="true"/>
    <section className="wall" aria-label="Bảng chọn chức năng SCAM SHIFT" aria-busy={intro}>
      <svg className="thread" viewBox="0 0 1100 560" preserveAspectRatio="none" aria-hidden="true"><path d="M260 85 L608 45 L900 82 L500 355 L222 388 L260 85 M608 45 L820 380 L500 355 M900 82 L820 380"/><circle cx="260" cy="85" r="4"/><circle cx="608" cy="45" r="4"/><circle cx="900" cy="82" r="4"/><circle cx="500" cy="355" r="4"/><circle cx="222" cy="388" r="4"/></svg>
      <button disabled={intro} className="object investigate" onClick={onCases} {...focusPiece('cases')} aria-label="Bắt đầu điều tra, chọn hồ sơ vụ việc"><span className="folder-tab"/><span className="pin"/><span className="item"><span className="obj-kicker">CASE FILE / 01</span><span className="obj-title">Bắt đầu<br/>điều tra</span><span className="obj-sub">Chọn màn và tiếp tục ca trực.</span><span className="stamp">HỒ SƠ MỞ</span></span></button>
      <button disabled={intro} className="object create" onClick={onCreate} {...focusPiece('create')} aria-label="Tạo màn chơi"><span className="pin"/><span className="item"><svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M4 20h4L20 8l-4-4L4 16zm10-14 4 4M4 20h16"/></svg><span className="obj-kicker">CASE STUDIO</span><span className="obj-title">Tạo màn chơi</span><span className="obj-sub">Sổ tay thiết kế tình huống</span></span></button>
      <button disabled={intro} className="object archive" onClick={onLibrary} {...focusPiece('library')} aria-label="Kho màn chơi thử"><span className="pin"/><span className="item"><span className="obj-kicker">ARCHIVE</span><svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M10 13h4"/></svg><span className="obj-title">Kho màn<br/>chơi thử</span><span className="obj-sub">Hồ sơ cá nhân</span></span></button>
      <button disabled={intro} className="object review" onClick={onReview} {...focusPiece('review')} aria-label="Đánh giá chéo"><span className="pin"/><span className="item"><span className="obj-kicker">BIÊN BẢN KIỂM CHỨNG</span><span className="checkmark">✓</span><span className="obj-title">Đánh giá chéo</span><span className="obj-sub">Chơi thử, phản biện và góp ý tình huống.</span></span></button>
      <button disabled={intro} className="object guide" onClick={onGuide} {...focusPiece('guide')} aria-label="Hướng dẫn cách chơi"><span className="pin"/><span className="item"><svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M12 6c-3-3-6-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2zm0 0v15"/></svg><span className="obj-title">Hướng dẫn</span><span className="obj-sub">Tìm hiểu cách chơi</span></span></button>
      <div className="decor decor-ticket" aria-hidden="true">SHIFT 01<br/>CASE NOTES<i/></div>
      <div className="decor decor-photo" aria-hidden="true"><svg viewBox="0 0 180 90"><rect width="180" height="90" fill="#36474a"/><path d="M0 72 180 59V90H0Z" fill="#566263"/><g fill="#233436"><rect x="6" y="20" width="38" height="43"/><rect x="55" y="8" width="32" height="58"/><rect x="98" y="25" width="25" height="39"/><rect x="133" y="12" width="40" height="52"/></g><g fill="#a7a695" opacity=".7"><path d="M14 29h5v4h-5zm12 0h5v4h-5zm-12 13h5v4h-5zm12 0h5v4h-5zm39-24h5v4h-5zm0 12h5v4h-5zm0 12h5v4h-5zm43-8h5v4h-5zm34-11h5v4h-5zm13 0h5v4h-5zm-13 13h5v4h-5zm13 0h5v4h-5z"/></g><path d="M0 77 180 65" stroke="#adb0a5" opacity=".5"/></svg><span>TRUNG TÂM / CA TRỰC</span></div>
      <div className="board-shade" aria-hidden="true"/>
    </section><div className="light-cone" aria-hidden="true"/></div>
    <div className="scene-vignette" aria-hidden="true"/><div className="transition-caption" aria-hidden="true">TRUNG TÂM HỖ TRỢ AN TOÀN SỐ / CA TRỰC MỚI</div>
    {intro&&<button className="skip-intro" onClick={onIntroFinished}>Bỏ qua chuyển cảnh ›</button>}
    <div className="board-footer"><p aria-live="polite"><strong>{caption.title}</strong> — {caption.description}</p><span className="hint-key">TAB → ENTER <b>/</b> ESC → QUAY LẠI</span></div>
  </main>
}
