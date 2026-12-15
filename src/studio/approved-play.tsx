import { useEffect, useState } from 'react'
import type { Case } from '../game/cases'
import { newId, scoreCustom, toolKinds, toolNames } from './custom-cases'
import type { CustomCase, CustomSubmission, ToolKind } from './custom-cases'
import { EvidencePreview } from '../evidence/evidence-preview'
import { Notebook, statuses } from '../game/investigation'
import { AnimatedProgress, CountUp, EvidenceToast, Icon, Portrait, RankMedal } from '../ui/presentation'
import type { Finding } from '../game/scoring'
import { evidenceFor, toolFor, ToolCollection } from '../evidence/tool-templates'
import '../styles/custom-mode.css'

const blankFinding = (): Finding => ({ status: 'UNASSESSED', sources: [], reason: '' })
const decisionText = (c: CustomCase, id: string) => c.decisionOptions.find(o => o.id === id)?.text || 'Chưa chọn'

function notebookCase(c: CustomCase): Case {
  return {
    title: c.title,
    topic: c.topic,
    level: 1,
    name: c.reporter,
    age: 0,
    job: '',
    time: '',
    report: c.report,
    request: c.request,
    questions: [],
    tools: [...new Set(c.documents.map(doc => toolFor(doc.templateType)))],
    evidence: Object.fromEntries(c.documents.map(doc => [doc.id, evidenceFor(doc)])),
    claims: c.claims.map(claim => ({ text: claim.text, status: claim.answer || 'UNASSESSED', sources: claim.sets.flat() })),
    verdict: 'VERIFY',
    lesson: c.conclusion
  }
}

export function ApprovedCasePlay({ caseData, onBack }: { caseData: CustomCase; onBack: () => void }) {
  const [phase, setPhase] = useState<'play' | 'report'>('play')
  const [playTool, setPlayTool] = useState<ToolKind | null>(null)
  const [found, setFound] = useState<string[]>([])
  const [toast, setToast] = useState<{ id: string; title: string } | null>(null)
  const [findings, setFindings] = useState<Finding[]>(() => caseData.claims.map(blankFinding))
  const [activeClaim, setActiveClaim] = useState(0)
  const [verdict, setVerdict] = useState('')
  const [submission, setSubmission] = useState<CustomSubmission | null>(null)

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const kinds = toolKinds.filter(kind => caseData.documents.some(doc => doc.templateType === kind))
  const game = notebookCase(caseData)

  function collect(id: string) {
    if (found.includes(id)) return
    setFound(v => (v.includes(id) ? v : [...v, id]))
    setToast({ id, title: game.evidence[id]?.title || id })
  }

  function editFinding(next: Finding) {
    setFindings(v => v.map((f, i) => (i === activeClaim ? next : f)))
  }

  function submit() {
    if (!verdict) return
    setSubmission({ findings, verdict, found })
    setPhase('report')
    window.scrollTo(0, 0)
  }

  function replay() {
    setFound([])
    setToast(null)
    setFindings(caseData.claims.map(blankFinding))
    setActiveClaim(0)
    setPlayTool(null)
    setVerdict('')
    setSubmission(null)
    setPhase('play')
    window.scrollTo(0, 0)
  }

  if (phase === 'report' && submission) {
    const score = scoreCustom(caseData, submission)
    const grade = score.total >= 90 ? 'S' : score.total >= 80 ? 'A' : score.total >= 65 ? 'B' : score.total >= 50 ? 'C' : 'D'
    const docName = (id: string) => caseData.documents.find(doc => doc.id === id)?.title || id

    return (
      <main className="interstitial report aar case-report custom-report">
        <article className="report-file">
          <section className="aar-overview report-paper" aria-label="Tóm tắt vụ việc">
            <span className="case-completed-stamp"><span>CASE</span> <span>COMPLETED</span></span>
            <div className="aar-title">
              <div>
                <div className="eyebrow">HỒ SƠ ĐÃ PHÊ DUYỆT / BÁO CÁO SAU XỬ LÝ · PHIÊN BẢN {caseData.version}</div>
                <h1>{caseData.title}</h1>
              </div>
            </div>
            <div className="report-result">
              <div className="report-decision"><h2><Icon name="document" />Bạn chọn</h2><p>{decisionText(caseData, submission.verdict)}</p></div>
              <div className="report-rank"><RankMedal grade={grade} /><div className="aar-rating"><strong><CountUp value={score.total} /><small>/100</small></strong></div></div>
              <div className="report-decision"><h2><Icon name="shield" />Phương án phù hợp</h2><p>{decisionText(caseData, caseData.correctDecisionId)}</p></div>
            </div>
            <div className="report-fact"><h2><Icon name="mail" />Tình huống</h2><p>{caseData.report}</p></div>
            <div className="report-fact"><h2><Icon name="directory" />Kết luận vụ việc</h2><p>{caseData.conclusion}</p></div>
            <dl className="score-strip">
              <div><dt><Icon name="document" />Cách xử lý</dt><dd>{score.decision}/20</dd><AnimatedProgress label="Điểm cách xử lý" value={score.decision} max={20} /></div>
              <div><dt><Icon name="shield" />Kiểm chứng</dt><dd>{score.verification}/50</dd><AnimatedProgress label="Điểm kiểm chứng" value={score.verification} max={50} /></div>
              <div><dt><Icon name="directory" />Điều tra</dt><dd>{score.investigation}/30</dd><AnimatedProgress label="Điểm điều tra" value={score.investigation} max={30} /></div>
            </dl>
            <p className="report-coverage">Đã thu thập {submission.found.length}/{caseData.documents.length} tài liệu.</p>
          </section>

          <section className="aar-claims">
            <header className="claim-report-heading"><h2>Phân tích từng lời khẳng định</h2></header>
            <div className="claim-report-list">
              {caseData.claims.map((claim, i) => {
                const detail = score.detail[i]
                const finding = submission.findings[i] || blankFinding()
                const state = finding.status === 'UNASSESSED' ? 'skipped' : finding.status !== claim.answer ? 'wrong' : detail.matched ? 'full' : 'partial'
                const outcome = state === 'full' ? 'Đúng và đủ căn cứ' : state === 'wrong' ? 'Nhận định sai' : state === 'partial' ? 'Đúng, cần xem lại căn cứ' : 'Chưa nhận định'
                return (
                  <details className="aar-claim claim-report-card" data-result={state} key={claim.id || newId()}>
                    <summary>
                      <span className="claim-report-number">{String(i + 1).padStart(2, '0')}</span>
                      <span><strong>{claim.text}</strong><small><Icon name={state === 'full' ? 'check' : state === 'wrong' ? 'cross' : 'warning'} />{outcome}</small></span>
                      <span className="claim-report-total"><b>{detail.answer + detail.evidence}/{detail.answerMax + detail.evidenceMax}</b><small>điểm</small></span>
                    </summary>
                    <div className="aar-claim-body">
                      <section className="claim-answer-panel" data-result={state}>
                        <div className="claim-answer-columns">
                          <div><small>Nhận định của bạn</small><strong>{statuses[finding.status]}</strong></div>
                          <div><small>Nhận định phù hợp</small><strong>{statuses[claim.answer || 'UNASSESSED']}</strong></div>
                        </div>
                        <p><Icon name={state === 'full' ? 'check' : 'document'} />{outcome}</p>
                      </section>
                      <section className="claim-comparison">
                        <h3><Icon name="document" />Kết quả và cách đối chiếu</h3>
                        <p>{claim.explanation}</p>
                        <p>Căn cứ bạn chọn: {finding.sources.map(docName).join(', ') || 'Chưa chọn'}</p>
                        <p>Căn cứ phù hợp: {claim.sets.filter(set => set.length).map(set => set.map(docName).join(' + ')).join(' hoặc ')}</p>
                      </section>
                    </div>
                  </details>
                )
              })}
            </div>
          </section>

          <section className="aar-guidance"><h2><Icon name="shield" />Hướng dẫn người dân</h2><p>{caseData.guidance}</p></section>
          <div className="toolbar">
            <button type="button" className="primary" onClick={replay}>Chơi lại</button>
            <button type="button" onClick={onBack}>← Kho màn chính</button>
          </div>
        </article>
      </main>
    )
  }

  return (
    <main className="custom-mode custom-play">
      <div className="custom-heading">
        <div><small>MÀN CHÍNH THỨC (ĐÃ PHÊ DUYỆT) / {caseData.topic}</small><h1>{caseData.title}</h1></div>
        <button type="button" onClick={onBack}>← Kho màn chính</button>
      </div>
      <div className="workspace custom-workspace">
        <section className="panel reception paper">
          <div className="panel-heading">PHIẾU TIẾP NHẬN</div>
          <div className="panel-body">
            <small>{caseData.id} · {caseData.author}</small>
            <h2>{caseData.title}</h2>
            <div className="person"><Portrait index={0} /><div><strong>{caseData.reporter}</strong><p>{caseData.topic}</p></div></div>
            <h3>Lời trình báo</h3><p className="quote">{caseData.report}</p>
            <h3>Yêu cầu hỗ trợ</h3><p>{caseData.request}</p>
          </div>
        </section>

        <section className="panel investigation">
          <div className="panel-heading">BÀN ĐIỀU TRA <span>{caseData.documents.length} tài liệu</span></div>
          <div className="tool-bar">
            {kinds.map(kind => (
              <button
                type="button"
                key={kind}
                aria-pressed={kind === playTool}
                className={kind === playTool ? 'selected' : ''}
                onClick={() => setPlayTool(kind)}
              >
                <Icon name={kind === 'sms' || kind === 'chat' ? 'phone' : kind} /> {toolNames[kind]}
              </button>
            ))}
          </div>
          <div className="panel-scroll investigation-body">
            <div className="tool-area">
              {playTool ? (
                <ToolCollection
                  key={playTool}
                  documents={caseData.documents.filter(d => d.templateType === playTool)}
                  found={found}
                  onCollect={collect}
                />
              ) : (
                <div className="idle">
                  <div className="terminal-radar" aria-hidden="true"><Icon name="shield" /></div>
                  <small>INVESTIGATION TERMINAL</small>
                  <h2>Ứng dụng điều tra</h2>
                  <p>Chọn một công cụ để mở hồ sơ liên quan.</p>
                </div>
              )}
            </div>
            {!!found.length && (
              <details className="evidence">
                <summary>Tài liệu đã thu thập ({found.length})</summary>
                {found.map(id => {
                  const doc = game.evidence[id]
                  return doc && <EvidencePreview key={id} doc={doc} label={`${id} · ${doc.title}`} row />
                })}
              </details>
            )}
          </div>
        </section>

        <section className="panel claims">
          <div className="panel-heading">SỔ TAY KIỂM CHỨNG</div>
          <div className="panel-body">
            <Notebook
              game={game}
              found={found}
              findings={findings}
              active={activeClaim}
              onSelect={setActiveClaim}
              onEdit={editFinding}
              titleOverride={caseData.title}
            />
          </div>
          <div className="handoff">
            <label>
              Quyết định xử lý
              <select value={verdict} onChange={e => setVerdict(e.target.value)}>
                <option value="">Chọn cách xử lý</option>
                {caseData.decisionOptions.map(option => (
                  <option key={option.id} value={option.id}>{option.text}</option>
                ))}
              </select>
            </label>
            <button type="button" className="primary full" disabled={!verdict} onClick={submit}>Nộp báo cáo</button>
          </div>
        </section>
      </div>
      {toast && <EvidenceToast key={toast.id} id={toast.id} title={toast.title} />}
    </main>
  )
}
