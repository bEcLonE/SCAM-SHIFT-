import { useState } from 'react'
import { loadCustomCases, validateCase } from './custom-cases'
import { newReview, parseReviews, reviewComplete, reviewCriteria, reviewHistoryOf, reviewKey, reviewTotal, saveReviewInList } from './peer-review-data'
import type { Review } from './peer-review-data'
import './peer-review.css'

type ReviewCase={key:string;title:string;topic:string;version:number;revision:string;author:string;draft:boolean}
const levels=['Chưa đạt','Đạt một phần','Đạt cơ bản','Tốt','Rất tốt']
const formatSavedTime=(iso:string)=>{const d=new Date(iso);return Number.isNaN(d.getTime())?iso:d.toLocaleString('vi-VN')}
export function PeerReview({onBack}:{onBack:()=>void}){
  const [available]=useState<ReviewCase[]>(()=>
    loadCustomCases().map(c=>({key:`custom:${c.id}`,title:c.title||'Màn chưa đặt tên',topic:c.topic,version:c.version,revision:`${c.version}:${c.updatedAt}`,author:c.author||'Chưa có tác giả',draft:!!validateCase(c).length}))
  )
  const [reviews,setReviews]=useState<Review[]>(()=>{try{return parseReviews(localStorage.getItem(reviewKey)||'[]')}catch{return []}})
  const [selected,setSelected]=useState<ReviewCase|null>(null),[form,setForm]=useState<Review|null>(null)
  const [filter,setFilter]=useState<'all'|'reviewed'|'unreviewed'>('all'),[query,setQuery]=useState(''),[notice,setNotice]=useState(''),[dirty,setDirty]=useState(false)
  const [drafts,setDrafts]=useState<Record<string,Review>>({})
  function open(c:ReviewCase){
    const latestSaved=reviews.find(r=>r.caseKey===c.key)
    const saved=latestSaved&&latestSaved.revision===c.revision?latestSaved:undefined
    const initial=drafts[c.key]||saved||{...newReview(c.key,c.revision),history:reviewHistoryOf(latestSaved)}
    setSelected(c);setForm(initial);setDirty(!!drafts[c.key]);setNotice('');window.scrollTo(0,0)
  }
  function change(next:Review){setForm(next);setDrafts(all=>({...all,[next.caseKey]:next}));setDirty(true);setNotice('')}
  function save(){
    if(!form||!reviewComplete(form))return
    const next={...form,savedAt:new Date().toISOString()}
    const all=saveReviewInList(reviews,next)
    try{localStorage.setItem(reviewKey,JSON.stringify(all));setReviews(all);setDrafts(old=>{const copy={...old};delete copy[next.caseKey];return copy});setDirty(false);setSelected(null);setForm(null);setNotice('Đã lưu đánh giá trên thiết bị này.');window.scrollTo(0,0)}catch{setNotice('Chưa lưu được đánh giá. Trình duyệt có thể đã hết dung lượng; nội dung bạn nhập vẫn được giữ.')}
  }
  const hasCurrentReview=(c:ReviewCase)=>reviews.some(r=>r.caseKey===c.key&&r.revision===c.revision)
  const shown=available.filter(c=>{
    const matchesFilter=filter==='all'||(filter==='reviewed'?hasCurrentReview(c):!hasCurrentReview(c))
    const matchesQuery=`${c.title} ${c.topic} ${c.author}`.toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi'))
    return matchesFilter&&matchesQuery
  })
  const history=form?reviewHistoryOf(form):[]
  return <main className="peer-review-page">
    <header className="peer-review-heading"><div><small>SCAM SHIFT / ĐÁNH GIÁ CHÉO</small><h1>{selected?selected.title:'Chọn màn tự tạo để đánh giá'}</h1><p>{selected?`${selected.topic||'Chưa có chủ đề'} · Phiên bản ${selected.version}`:'Chọn một màn tự tạo đang có trong kho trên thiết bị này.'}</p></div><button onClick={()=>{if(selected){setSelected(null);setForm(null);setNotice('');window.scrollTo(0,0)}else if(!Object.keys(drafts).length||window.confirm('Có đánh giá chưa lưu. Rời mục đánh giá chéo?'))onBack()}}>{selected?'← Danh sách màn':'← Bảng hồ sơ'}</button></header>
    {!selected&&notice&&<p role="status" className="peer-review-list-notice">{notice}</p>}
    {!selected&&<><div className="peer-review-toolbar"><div role="group" aria-label="Lọc màn để đánh giá">{([['all','Tất cả'],['unreviewed','Chưa đánh giá'],['reviewed','Đã đánh giá']] as const).map(([id,label])=><button key={id} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label} <span>{id==='all'?available.length:available.filter(c=>id==='reviewed'?hasCurrentReview(c):!hasCurrentReview(c)).length}</span></button>)}</div><input aria-label="Tìm màn để đánh giá" placeholder="Tìm màn chơi..." value={query} onChange={e=>setQuery(e.target.value)}/></div>
      <div className="peer-review-cases">{shown.map(c=>{const saved=reviews.find(r=>r.caseKey===c.key);const historyCount=reviewHistoryOf(saved).length;return <button className="peer-case" key={c.key} onClick={()=>open(c)}><small>MÀN TỰ TẠO · PHIÊN BẢN {c.version}{c.draft?' / BẢN NHÁP':''}</small><h2>{c.title}</h2><p>{c.topic||c.author}</p><div><span>{drafts[c.key]?'Đánh giá chưa lưu':saved?saved.revision===c.revision?`Đã đánh giá ${reviewTotal(saved.ratings)}/100${historyCount>1?` (${historyCount} lần)`:''}`:'Màn đã cập nhật — cần đánh giá lại':'Chưa đánh giá'}</span><strong>Đánh giá →</strong></div></button>})}</div>{!shown.length&&<p className="peer-empty">{available.length?'Không có màn phù hợp với bộ lọc.':'Chưa có màn tự tạo nào trong kho. Hãy tạo hoặc nhập màn chơi trước khi đánh giá.'}</p>}</>}
    {selected&&form&&<form className="peer-review-form" onSubmit={e=>{e.preventDefault();save()}}>
      <div className="peer-rubric" role="table" aria-label="Tiêu chí đánh giá màn chơi"><div className="peer-rubric-head" role="row"><strong role="columnheader">TIÊU CHÍ ĐÁNH GIÁ</strong><strong role="columnheader">MỨC ĐỘ ĐÁP ỨNG</strong><strong role="columnheader">ĐIỂM</strong></div>
        {reviewCriteria.map((c,i)=><div className="peer-rubric-row" role="row" key={c.title}><div role="cell"><h2>{String(i+1).padStart(2,'0')}. {c.title}</h2><p>{c.description}</p></div><div role="cell"><fieldset className="peer-rating"><legend>{c.title}</legend>{levels.map((level,j)=><label key={level} title={level}><input type="radio" name={`criterion-${i}`} value={j+1} aria-label={`${c.title}: ${j+1} — ${level}`} checked={form.ratings[i]===j+1} onChange={()=>change({...form,ratings:form.ratings.map((n,k)=>k===i?j+1:n)})}/><span>{j+1}</span></label>)}</fieldset></div><div className="peer-points" role="cell"><strong>{form.ratings[i]?form.ratings[i]*c.weight/5:'—'}</strong> / {c.weight}</div></div>)}
      </div><p className="peer-rating-guide">{levels.map((l,i)=><span key={l}>{i+1} — {l}</span>)}</p>
      <div className="peer-feedback"><label>Nhận xét và đề xuất chỉnh sửa<textarea value={form.comment} onChange={e=>change({...form,comment:e.target.value})} maxLength={10000} placeholder="Nêu lời khẳng định, bằng chứng hoặc kết luận cần chỉnh sửa (nếu có)..."/></label><fieldset className="peer-conclusion"><legend>Kết luận đánh giá</legend>{([['agree','✓ Đồng ý với nội dung màn chơi'],['revise','↺ Đề nghị chỉnh sửa']] as const).map(([value,label])=><label key={value}><input type="radio" name="review-conclusion" value={value} checked={form.conclusion===value} onChange={()=>change({...form,conclusion:value})}/><span>{label}</span></label>)}</fieldset></div>
      <footer className="peer-review-footer"><div><span>Tổng điểm</span><strong>{reviewTotal(form.ratings)}<small> / 100</small></strong><p>{form.ratings.filter(Boolean).length}/6 tiêu chí đã chọn{dirty?' — Chưa lưu':''}</p></div><div><button type="submit" className="primary" disabled={!reviewComplete(form)}>Lưu đánh giá</button><small>Đánh giá được lưu trên thiết bị này.</small></div></footer>
      {!reviewComplete(form)&&<p className="peer-review-hint">Chọn mức đáp ứng cho cả 6 tiêu chí và một kết luận để lưu đánh giá.</p>}
      {notice&&<p role="status" className="peer-review-notice">{notice}</p>}
      <section className="peer-history" aria-label="Lịch sử đánh giá">
        <div className="peer-history-head"><h3>Lịch sử đánh giá</h3><span>{history.length} lần lưu</span></div>
        {!history.length?<p className="peer-history-empty">Chưa có lịch sử đánh giá cho màn chơi này.</p>:
          <ol className="peer-history-list">{history.map((entry,idx)=><li key={`${entry.savedAt}-${idx}`} className="peer-history-item">
            <div className="peer-history-top">
              <div><strong>{reviewTotal(entry.ratings)}/100 điểm</strong><span>{formatSavedTime(entry.savedAt)}</span></div>
              <div className="peer-history-tags">
                <span className={`peer-history-verdict ${entry.conclusion}`}>{entry.conclusion==='agree'?'✓ Đồng ý với nội dung màn chơi':'↺ Đề nghị chỉnh sửa'}</span>
                {entry.revision!==selected.revision&&<span className="peer-history-old">Bản trước</span>}
              </div>
            </div>
            <div className="peer-history-scores">{entry.ratings.map((score,i)=><span key={reviewCriteria[i].title} title={reviewCriteria[i].title}>{String(i+1).padStart(2,'0')}: {score}/5</span>)}</div>
            {entry.comment.trim()&&<p className="peer-history-comment">{entry.comment}</p>}
          </li>)}</ol>}
      </section>
    </form>}
  </main>
}
