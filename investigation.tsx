import { useState } from 'react'
import type { Case, Status, Tool, Verdict } from './cases'
import { briefs, evaluate, formatPoints } from './scoring'
import type { Finding, Submission } from './scoring'
import { tools } from './simulators'
import { CollectedEvidenceItems, collectedEvidenceGroups, EvidencePreview } from './evidence-preview'
import { AnimatedProgress, CountUp, Icon, RankMedal } from './presentation'
import { TutorialCue } from './tutorial-cue'
import type { GuidanceStep } from './chapter'

export function GuidanceList({steps}:{steps:GuidanceStep[]}) {
  return <ol>{steps.map(step => typeof step === 'string' ? <li key={step}>{step}</li> :
    <li key={step.title}><strong>{step.title}</strong>{step.text}</li>)}</ol>
}

export const statuses: Record<Status, string> = { UNASSESSED:'Chưa đánh giá', CONFIRMED:'Đã xác thực', REFUTED:'Bị bác bỏ', INCONCLUSIVE:'Chưa đủ căn cứ' }
export const verdicts: Record<'APPROVE'|'VERIFY'|'DENY',string> = {
  APPROVE:'Cho phép thực hiện yêu cầu.', VERIFY:'Tạm dừng để tiếp tục xác minh.', DENY:'Từ chối yêu cầu hiện tại.'
}
export const handlingLabel = 'Chọn cách xử lý'
const viralDecisionFeedback:Partial<Record<Verdict,string>> = {
  APPROVE:'Sự kiện có thật và lượt chia sẻ của người nổi tiếng chưa xác minh được chiến dịch quyên góp.',
  UNVERIFIED:'Phản hồi về công văn xác nhận UBND xã không phát hành văn bản như bài đăng tuyên bố. Căn cứ này đủ để bác bỏ thông tin xác nhận của địa phương trong bài.',
  FALSE_EVENT:'Phát hiện tư liệu cũ không đủ để phủ nhận vụ lũ đã được xác nhận từ các nguồn độc lập.',
  DENY:'Kết luận phù hợp. Phản hồi về công văn bác bỏ thông tin xác nhận của địa phương trong bài đăng.',
}
const descriptions = {
  CONFIRMED:'Tài liệu xác nhận lời khai.', REFUTED:'Tài liệu mâu thuẫn với lời khai.',
  INCONCLUSIVE:'Thông tin hiện có chưa đủ để kết luận.'
}
const origins: Record<string, Tool> = {
  message:'phone', calls:'phone', profile:'portal', tuition:'portal', directory:'directory',
  transfer:'transaction', history:'transaction', mail:'email', headers:'email', link:'email',
  policy:'browser', activity:'browser', identity:'call', followup:'call', order:'shopping',
  tracking:'shopping', support:'shopping'
}

export function sourceName(game: Case, id: string) {
  if (id === 'attachment') return game.tools.includes('email') ? tools.email[1] : tools.phone[1]
  if (id === 'link' && !game.tools.includes('email')) return tools.browser[1]
  const tool = game.evidence[id]?.tool ?? origins[id]
  return tool ? tools[tool][1] : 'Hồ sơ tiếp nhận'
}

type NotebookProps = {
  game:Case; found:string[]; findings:Finding[]; active:number;
  onSelect:(i:number)=>void; onEdit:(finding:Finding)=>void;
  tutorialStep?:number; titleOverride?:string
}
export function Notebook({game,found,findings,active,onSelect,onEdit,tutorialStep,titleOverride}:NotebookProps) {
  const [documents,setDocuments] = useState(false)
  const completed = findings.filter(finding => finding.status !== 'UNASSESSED').length
  const draft = findings[active]

  function toggle(id:string) {
    onEdit({...draft,sources:draft.sources.includes(id) ? draft.sources.filter(source => source !== id) : [...draft.sources,id]})
  }

  return <div className="notebook">
    <div className="notebook-caption"><strong>{titleOverride ?? game.title.toLocaleLowerCase('en').replace(/\b[a-z]/g, letter => letter.toUpperCase())}</strong><span>{completed}/{game.claims.length} đã nhận định</span></div>
    <div className="claim-index" aria-label="Danh sách lời khẳng định">
      {game.claims.map((claim,i) => <button key={claim.text} aria-current={i === active ? 'step' : undefined}
        data-assessed={findings[i].status !== 'UNASSESSED'}
        aria-label={'Lời khẳng định ' + (i + 1) + (findings[i].status === 'UNASSESSED' ? ', chưa đánh giá' : ', đã nhận định')}
        className={i === active ? 'selected' : ''} onClick={() => {onSelect(i);setDocuments(false)}}>
        {i + 1}
      </button>)}
    </div>
    <div className="claim-progress" role="progressbar" aria-label="Tiến độ kiểm chứng" aria-valuemin={0}
      aria-valuenow={completed} aria-valuemax={game.claims.length}>
      <span style={{transform:`scaleX(${completed / game.claims.length})`}}/>
    </div>
    <div className="claim-bubble" key={active}><small>Lời khẳng định {active + 1}/{game.claims.length}</small><h3>{game.claims[active].text}</h3></div>
    {tutorialStep === 5 && <TutorialCue step={6}>So sánh hai mốc giờ rồi chọn nhận định cho lời khẳng định này.</TutorialCue>}
    <div className="status-options" data-tutorial-target={tutorialStep === 5} role="group" aria-label="Nhận định">
      {Object.entries(descriptions).map(([id,description]) => <button key={id} aria-pressed={draft.status === id}
        className={draft.status === id ? 'selected' : ''} onClick={() => onEdit({...draft,status:id as Status})}>
        <strong>{statuses[id as Status]}{draft.status === id && <Icon name="check"/>}</strong><small>{description}</small></button>)}
    </div>
    <div className="notebook-sources">
      {tutorialStep === 6 && <TutorialCue step={7}>{documents ? 'Tích vào tài liệu giúp bạn kiểm chứng giờ mở cửa.' : 'Mở danh sách tài liệu để đính kèm căn cứ cho nhận định.'}</TutorialCue>}
      <button aria-expanded={documents} data-tutorial-target={tutorialStep === 6 && !documents} onClick={() => setDocuments(!documents)}>Tài liệu làm căn cứ ({draft.sources.length})</button>
      {documents && (found.length === 0 ? <p>Chưa thu thập tài liệu. Mở công cụ để đọc hồ sơ.</p> : <CollectedEvidenceItems groups={collectedEvidenceGroups(game.caseId,found,draft.sources)} selected={draft.sources} render={id => {
        const doc = game.evidence[id]
        if (!doc) return null
        return <div className="notebook-source" key={id} data-selected={draft.sources.includes(id)} data-tutorial-target={tutorialStep === 6}><label><input type="checkbox" checked={draft.sources.includes(id)} onChange={() => toggle(id)}/><span>{doc.title}</span></label>
          <EvidencePreview doc={doc} label="Đọc tài liệu"/></div>
      }}/>)}
    </div>
    <div className="toolbar">
      {active < game.claims.length - 1 && <button className="claim-next" onClick={() => {onSelect(active+1);setDocuments(false)}}>Vấn đề tiếp theo <span aria-hidden="true">›</span></button>}</div>
  </div>
}

export function AfterAction({game,index,code,report,practice,unlockLabel,onNext,onArchive}:{
  game:Case;index:number;code:string;report:Submission;practice:boolean;unlockLabel?:string;
  onNext?:()=>void;onArchive?:()=>void
}) {

  const score = evaluate(game,index,report)
  const [filter,setFilter]=useState('all')
  const brief = briefs[index]
  return <main className="interstitial report aar case-report">
    <article className="report-file">
    <section className="aar-overview report-paper" aria-label="Tóm tắt vụ việc">
      <span className="case-completed-stamp"><span>CASE</span>{' '}<span>COMPLETED</span></span>
      <div className="aar-title">
        <div><div className="eyebrow">{code} / BÁO CÁO SAU XỬ LÝ</div><h1>{game.title}</h1></div>
      </div>
      <div className="report-result">
        <div className="report-decision"><h2><Icon name="document"/>Bạn chọn</h2><p>{game.verdictOptions?.[report.verdict] ?? report.verdict}</p></div>
        <div className="report-rank">
          <RankMedal grade={score.grade}/>
          <div className="aar-rating"><strong><CountUp value={score.total} format={formatPoints}/><small>/100</small></strong></div>
        </div>
        <div className="report-decision"><h2><Icon name="shield"/>Phương án phù hợp</h2><p>{game.verdictOptions?.[game.verdict] ?? game.verdict}</p></div>
      </div>
      <p className={score.unsafe ? 'aar-safety unsafe' : 'aar-safety'}>
        {score.unsafe ? 'LỖI AN TOÀN NGHIÊM TRỌNG' : 'Không có phê duyệt nguy hiểm trong kịch bản'}
      </p>
      {game.caseId==='CASE-005' && <p className="report-coverage">{score.decisionEvidenceMissing
        ? 'Bài nộp chưa thu thập phản hồi xác minh công văn trong Danh bạ. Cần căn cứ này để kết luận bài kêu gọi giả mạo thông tin của địa phương.'
        : viralDecisionFeedback[report.verdict]}</p>}
      {brief.summary.length > 0 && <ul className="aar-reasons">{brief.summary.map(reason => <li key={reason}>{reason}</li>)}</ul>}
      <div className="report-fact"><h2><Icon name="mail"/>Tình huống</h2><p>{game.report}</p></div>
      <div className="report-fact"><h2><Icon name="directory"/>Kết luận vụ việc</h2><p>{game.lesson}</p></div>
      <dl className="score-strip">
        <div><dt><Icon name="document"/>Cách xử lý</dt><dd>{score.decision}/{score.decisionMax}</dd><AnimatedProgress label="Điểm cách xử lý" value={score.decision} max={score.decisionMax}/></div>
        <div><dt><Icon name="shield"/>Kiểm chứng</dt><dd>{formatPoints(score.verification)}/{score.verificationMax}</dd><AnimatedProgress label="Điểm kiểm chứng" value={score.verification} max={score.verificationMax}/></div>
        <div><dt><Icon name="directory"/>Điều tra</dt><dd>{formatPoints(score.investigation)}/{score.investigationMax}</dd><AnimatedProgress label="Điểm điều tra" value={score.investigation} max={score.investigationMax}/></div>
        {report.advice !== undefined && <div><dt>Xử lý an toàn · v0.2</dt><dd>{score.advice}/15</dd></div>}
      </dl>
      <p className="report-coverage">Đã thu thập {score.found.filter(Boolean).length}/{score.found.length} nhóm nguồn.
        {!practice && <> Kiểm chứng gồm đáp án {formatPoints(score.accuracy)}/30 và căn cứ {formatPoints(score.evidence)}/20.</>}</p>
      {report.legacy && <small>Hồ sơ chuyển từ v0.1. Nhật ký nguồn và hướng dẫn xử lý của bản cũ chỉ có dữ liệu một phần.</small>}
    </section>
    {unlockLabel && <div className="unlock-notice" role="status">Đã mở khóa <strong>{unlockLabel}</strong></div>}
    {brief.guidance.length > 0 && <section className="aar-guidance"><h2><Icon name="shield"/>Hướng dẫn người dân</h2>
      <GuidanceList steps={brief.guidance}/>
    </section>}
    <section className="aar-claims">
      <header className="claim-report-heading"><h2>Phân tích từng lời khẳng định</h2>
        <label>Lọc kết quả <select value={filter} onChange={event=>setFilter(event.target.value)}>
          <option value="all">Tất cả</option><option value="full">Đúng và đủ căn cứ</option>
          <option value="partial">Đúng, cần xem lại căn cứ</option><option value="wrong">Nhận định sai</option>
          <option value="skipped">Chưa nhận định</option>
        </select></label>
      </header>
      <div className="claim-report-list" key={filter}>
      {game.claims.map((claim,i) => {
        const entry = score.claims[i]
        const [analysis] = brief.analysis[i]
        const state=entry.finding.status==='UNASSESSED'?'skipped':!entry.correct?'wrong':entry.supported?'full':'partial'
        if(filter!=='all' && filter!==state) return null
        const icon=state==='full'?'check':state==='wrong'?'cross':state==='partial'?'warning':'document'
        const outcome = state === 'skipped' ? 'Chưa thực hiện kiểm chứng'
          : !entry.correct ? 'Nhận định sai' : entry.supported ? 'Đúng và đủ căn cứ'
          : entry.missing.length ? 'Đúng nhưng thiếu căn cứ phù hợp' : 'Đủ căn cứ, có tài liệu không liên quan'
        return <details className="aar-claim claim-report-card" data-result={state} key={claim.text}>
          <summary><span className="claim-report-number">{String(i+1).padStart(2,'0')}</span>
            <span><strong>{claim.text}</strong><small><Icon name={icon}/>{outcome}</small></span>
            <span className="claim-report-total"><b>{formatPoints(entry.points)}/{formatPoints(entry.max)}</b><small>Điểm</small></span>
          </summary>
          <div className="aar-claim-body">
            <section className="claim-answer-panel" data-result={state}>
              <div className="claim-answer-columns">
                <div><small>Nhận định của bạn</small><strong>{statuses[entry.finding.status]}</strong></div>
                <div><small>Nhận định phù hợp</small><strong>{statuses[claim.status]}</strong></div>
              </div>
              <p><Icon name={state==='skipped'?'document':entry.correct?'check':'cross'}/>{state==='skipped'?'Bạn chưa đưa ra nhận định.':entry.correct?'Bạn đã đưa ra nhận định phù hợp.':'Nhận định của bạn chưa phù hợp.'}</p>
            </section>
            <section className="claim-comparison">
              <h3><Icon name="document"/>Kết quả và cách đối chiếu</h3>
              <p>{analysis}</p>
            </section>
          </div>
        </details>
      })}
      </div>
    </section>
    <div className="toolbar">{onArchive && <button onClick={onArchive}>Hồ sơ vụ việc</button>}{onNext && <button className="primary" onClick={onNext}>{practice ? 'Bắt đầu ca trực' : index === 4 ? 'Xem tổng kết ca trực' : 'Tiếp tục vụ việc'}</button>}</div>
    </article>
  </main>
}
