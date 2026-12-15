import { canAccessLibrary, canAccessPeerReview, canCreateCase, loadSession, logoutSession } from './ui/auth'
import type { Account } from './ui/auth'
import { AccountControl, LoginDialog } from './ui/auth-ui'
import { PeerReview } from './studio/peer-review'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { NotificationProvider, useNotification } from './ui/notifications'
import { shiftDate, cases, practice as practiceCase } from './game/cases'
import type { Tool, Verdict } from './game/cases'
import { tools } from './game/simulators'
import { ChapterTool } from './game/chapter-tools'
import { TutorialCue } from './game/tutorial-cue'
import { FieldGuide } from './game/field-guide'
import { AfterAction, GuidanceList, handlingLabel, Notebook, verdicts } from './game/investigation'
import { CollectedEvidenceItems, collectedEvidenceGroups, EvidencePreview } from './evidence/evidence-preview'
import { briefs, evaluate, formatPoints } from './game/scoring'
import type { Finding, Submission } from './game/scoring'
import { CaseArchive } from './game/archive'
import { AnimatedProgress, CaseLoading, CountUp, EvidenceToast, Icon, Portrait, RankMedal, SystemStatus, TerminalDialog, Workstation } from './ui/presentation'
import { useGameAudio } from './ui/game-audio'
import { CustomMode } from './studio/custom-mode'
import { FeatureBoard } from './ui/feature-board'
import { caseCode as code, changeEntry, freshDraft, loadProgress, needsChapterConsent, progressKey, rank, unlocked } from './game/progression'
import type { Draft } from './game/progression'
import './styles/style.css'
import './styles/cinematic.css'
import './styles/studio.css'

type Screen = 'menu' | 'feature-board' | 'archive' | 'archive-report' | 'desk' | 'report' | 'summary' | 'custom-create' | 'custom-library' | 'peer-review'
const practiceIndex = cases.length
const scenarios = [...cases,practiceCase]
const initial = ['Email thu bổ sung và phiếu đính kèm','Bài tuyển dụng và hợp đồng CTV','Cuộc gọi và SMS cập nhật','Cuộc gọi video và bản nháp viện phí','Bài kêu gọi cứu trợ','Tin nhắn về giờ mở cửa']
const tutorialSteps = 8

function App() {
  const notify = useNotification()
  const [account,setAccount] = useState<Account|null>(loadSession)
  const [loginModal,setLoginModal] = useState<{open:boolean;reason?:string;pendingScreen?:Screen}>({open:false})
  const [screen,setScreen] = useState<Screen>('menu')
  const [archivedCase,setArchivedCase] = useState(0)
  const [progress,setProgress] = useState(loadProgress)
  const [chapterConsent,setChapterConsent] = useState(needsChapterConsent)
  const [practice,setPractice] = useState<Draft|null>(null)
  const [practiceReport,setPracticeReport] = useState<Submission|null>(null)
  const [justUnlocked,setJustUnlocked] = useState<number|null>(null)
  const [lesson,setLesson] = useState(0)
  const [tool,setTool] = useState<Tool|null>(null)
  const [overlay,setOverlay] = useState<'rules'|'pause'|'submit'|'chapter'|null>(null)
  const [storageFailed,setStorageFailed] = useState(false)
  const [menuNotice,setMenuNotice] = useState(false)
  const [boardIntro,setBoardIntro] = useState(false)
  const [boardCurtain,setBoardCurtain] = useState(false)
  const boardFadeTimer=useRef<number|null>(null)
  const boardEndTimer=useRef<number|null>(null)
  const [instance,setInstance] = useState(0)
  const [caseIntro,setCaseIntro] = useState<number|null>(null)
  const [revealingDesk,setRevealingDesk] = useState(false)
  const revealDesk=useCallback(()=>setRevealingDesk(true),[])
  const dismissCaseIntro=useCallback(()=>setCaseIntro(null),[])
  const [toast,setToast] = useState<{id:string;title:string}|null>(null)
  const investigationMusic = screen === 'feature-board' || screen === 'archive' || (screen === 'desk' && caseIntro === null)
  const audio = useGameAudio(screen === 'menu' ? 'menu' : investigationMusic ? 'investigation' : null)
  const toolScroll = useRef<HTMLDivElement>(null)
  const toolPositions = useRef<Partial<Record<Tool,number>>>({})
  const index = practice?.index ?? progress.lastCase
  const game = scenarios[index]
  const entry = progress.entries[index]
  const session = practice ?? entry?.draft
  const report = practice ? practiceReport : entry?.latest
  const latest = progress.entries.map(item => item?.latest)
  const total = latest.reduce((sum,item,i) => sum + (item ? evaluate(cases[i],i,item).total : 0),0)
  const done = latest.filter(Boolean).length

  useEffect(()=>{
    if(!toast) return
    const timer=window.setTimeout(()=>setToast(null),2200)
    return ()=>window.clearTimeout(timer)
  },[toast])

  useLayoutEffect(() => {
    if (toolScroll.current) toolScroll.current.scrollTop = tool ? toolPositions.current[tool] ?? 0 : 0
  },[screen,tool,instance])

  useEffect(() => {

    if (chapterConsent) return
    try {
      localStorage.setItem(progressKey,JSON.stringify(progress))
      setStorageFailed(false)
    } catch { setStorageFailed(true) }
  },[progress,chapterConsent])

  useEffect(() => {
    if (storageFailed) notify('Trình duyệt không lưu được tiến trình. Hãy giữ trang mở để tiếp tục.','error')
  },[storageFailed,notify])

  function start() { setPractice(null); if (chapterConsent) setOverlay('chapter'); else {setOverlay(null);setScreen('archive')} }
  function openProtected(target: 'custom-create' | 'custom-library' | 'peer-review', reason: string) {
    const allowed = target === 'custom-create' ? canCreateCase(account) : target === 'custom-library' ? canAccessLibrary(account) : canAccessPeerReview(account)
    if (!allowed) {
      setLoginModal({ open: true, reason, pendingScreen: target })
      return
    }
    setScreen(target)
    window.scrollTo(0,0)
  }
  function handleLogout() {
    logoutSession()
    setAccount(null)
    if (screen === 'custom-create' || screen === 'custom-library' || screen === 'peer-review') {
      setScreen('feature-board')
    }
  }
  function clearBoardTimers() { if(boardFadeTimer.current!==null)window.clearTimeout(boardFadeTimer.current);if(boardEndTimer.current!==null)window.clearTimeout(boardEndTimer.current);boardFadeTimer.current=null;boardEndTimer.current=null }
  function finishBoardIntro() { clearBoardTimers();setBoardIntro(false);setBoardCurtain(false);setScreen('feature-board') }
  function menu() { clearBoardTimers();setPractice(null);setOverlay(null);setCaseIntro(null);setMenuNotice(false);setBoardIntro(false);setBoardCurtain(false);setScreen('menu');window.scrollTo(0,0) }
  function board() { clearBoardTimers();setPractice(null);setOverlay(null);setCaseIntro(null);setMenuNotice(false);setBoardIntro(false);setBoardCurtain(false);setScreen('feature-board');window.scrollTo(0,0) }
  function enterBoard() {
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){board();return}
    clearBoardTimers();setBoardCurtain(true)
    boardFadeTimer.current=window.setTimeout(()=>{
      setPractice(null);setOverlay(null);setCaseIntro(null);setMenuNotice(false)
      setBoardIntro(true);setScreen('feature-board');setBoardCurtain(false);window.scrollTo(0,0)
      boardEndTimer.current=window.setTimeout(finishBoardIntro,3000)
    },190)
  }
  function desk(next:Draft,isPractice = false) {
    audio.play('boot')
    audio.play('scan',.36)
    if (isPractice) { setPractice(next);setPracticeReport(null) }
    else {
      setPractice(null)
      setProgress(value => changeEntry(value,next.index,slot => ({...slot,draft:next})))
    }
    setJustUnlocked(null)
    setToast(null)
    setRevealingDesk(false)
    setCaseIntro(next.index)
    toolPositions.current = {}
    setTool(null);setInstance(value => value + 1);setScreen('desk')
  }
  function openCase(target:number) {
    if (!cases[target] || !unlocked(progress,target)) return
    const resumed = progress.entries[target]?.draft
    const draft = resumed ?? freshDraft(target)
    const options = cases[target].verdictOptions
    desk(draft.verdict && options && !options[draft.verdict] ? {...draft,verdict:''} : draft)
  }
  function switchTool(next:Tool) {
    if (tool && toolScroll.current) toolPositions.current[tool] = toolScroll.current.scrollTop
    setTool(next)
    if(tool!==next) audio.play('tool')
  }
  function beginPractice() { setLesson(0);desk(freshDraft(practiceIndex),true) }
  function advance(from:number) { setLesson(value => value === from ? from + 1 : value) }
  function update(change:(value:Draft)=>Draft) {
    if (practice) setPractice(value => value ? change(value) : value)
    else setProgress(value => changeEntry(value,index,slot => slot.draft ? {...slot,draft:change(slot.draft)} : slot))
  }
  function collect(id:string) {
    if (!game.evidence[id]) return
    if (!session?.found.includes(id)) {
      setToast({id,title:game.evidence[id].title})
      audio.play('evidence')
    }
    update(value => value.found.includes(id) ? value : {...value,found:[...value.found,id]})
    if (practice && id === 'message') advance(1)
    if (practice && id === 'directory') advance(2)
  }
  function edit(finding:Finding) {
    if (session?.findings[session.active]?.status !== finding.status) audio.play('claim')
    update(value => ({...value,findings:value.findings.map((entry,i) => i === value.active ? finding : entry)}))
    if (practice && finding.status !== 'UNASSESSED') setLesson(step => {
      if (step === 5) return finding.sources.length ? 7 : 6
      return step === 6 && finding.sources.length ? 7 : step
    })
  }
  const incomplete = !!session?.findings.some((entry,i) => entry.status === 'UNASSESSED' || (!entry.sources.length && game.claims[i].sources.length > 0))
  function submit() {
    if (!session?.verdict) return
    const submission:Submission = {findings:session.findings,verdict:session.verdict,found:session.found}
    const result = evaluate(game,index,submission)
    audio.play(result.decision===result.decisionMax?'complete':'error')
    if (practice) setPracticeReport(submission)
    else {
      if (cases[index+1] && !unlocked(progress,index+1)) {
        setJustUnlocked(index+1)
        audio.play('unlock',.46)
        notify(`Đã mở khóa ${code(index+1)}.`)
      }
      setProgress(value => changeEntry(value,index,slot => ({
        latest:submission,best:Math.max(slot.best ?? 0,result.total)
      })))
    }
    setOverlay(null);setScreen('report')
  }
  function next() {
    if (practice) { start();return }
    if (index === cases.length - 1) setScreen('summary')
    else openCase(index+1)
  }

  return <div className={screen === 'desk' ? 'shell desk-shell' : screen === 'menu' ? 'shell menu-shell' : 'shell'}
    onClickCapture={audio.beginClick}
    onClick={event=>{
      const control=event.target instanceof Element ? event.target.closest('button,summary,a[href],input[type="checkbox"],input[type="range"],[role="button"]') : null
      if(control && !control.matches(':disabled,[aria-disabled="true"]')) audio.playClick()
    }}
    onChange={event=>{if(event.target instanceof HTMLSelectElement) audio.play('tool')}}>
    <header className="top"><button type="button" className="wordmark" onClick={menu} aria-label="SCAM SHIFT – Về menu chính"><span className="mark">S</span>CAM <b>SHIFT</b></button>
      <span className="top-caption">TRUNG TÂM HỖ TRỢ AN TOÀN SỐ</span>
      <div className="top-actions">
          {screen === 'feature-board' && <button disabled={boardIntro} onClick={menu}>← Menu chính</button>}
        {screen === 'desk' && <><button onClick={() => setOverlay('rules')}>Sổ tay</button><button onClick={() => setOverlay('pause')}>Tạm dừng</button></>}
        {audio.controls}
        <AccountControl account={account} onOpenLogin={() => setLoginModal({ open: true })} onLogout={handleLogout} />
      </div>
    </header>
    {screen === 'menu' && <main className="menu">
      <Workstation/>
      <section className="menu-copy"><h1>SCAM <em>SHIFT</em></h1>
        <h2>Mỗi quyết định đều có hệ quả.</h2>
        <p>Bạn là nhân viên trực tại Trung tâm hỗ trợ an toàn số. Mỗi ngày, những người dân tìm đến bạn với các tin nhắn, cuộc gọi, email và yêu cầu đáng ngờ.</p>
        <p>Nhiệm vụ của bạn là kiểm tra thông tin, xác minh lời khai và đưa ra quyết định trước khi họ thực hiện những hành động có thể gây nguy hiểm.</p>
        <p>Không phải mọi điều đáng ngờ đều là lừa đảo. Không phải mọi thông tin chính xác đều đáng tin cậy.</p>
        <p>Hãy điều tra cẩn thận. Mỗi quyết định đều có hệ quả.</p>
        <div className="toolbar"><button className="primary hero-start" onClick={enterBoard}><Icon name="play"/>Bắt đầu</button>
          <button onClick={beginPractice}><Icon name="document"/>Hướng dẫn</button></div>
      </section>
    </main>}
    {screen === 'feature-board' && <FeatureBoard intro={boardIntro} onIntroFinished={finishBoardIntro} onBack={menu} onCases={start}
      onCreate={()=>openProtected('custom-create','Đăng nhập để tạo màn chơi mới.')}
      onLibrary={()=>openProtected('custom-library','Đăng nhập để truy cập Kho màn chơi thử.')}
      onReview={()=>openProtected('peer-review','Đăng nhập để tham gia đánh giá chéo.')} onGuide={beginPractice} reviewNotice={menuNotice}/>}
    <div className={`board-fade-curtain${boardCurtain?' dark':''}`} aria-hidden="true"/>
    {(screen === 'custom-create' || screen === 'custom-library') && account && <CustomMode key={screen} account={account} initialView={screen === 'custom-create' ? 'editor' : 'library'} onBack={board}/>}

    {screen === 'peer-review' && account && <PeerReview key={account.id} account={account} onBack={board}/>}
    {screen === 'archive' && <CaseArchive progress={progress} recentlyUnlocked={justUnlocked} onOpen={openCase} onMenu={board}
      onReport={target=>{setArchivedCase(target);setScreen('archive-report');window.scrollTo(0,0)}}/>}
    {screen === 'desk' && session && <main className={caseIntro===null || revealingDesk ? 'work desk-content-ready' : 'work'}>
      {practice ? <div className="shift-bar lesson-bar">
        <span><Icon name="shield"/> LUYỆN TẬP <b>{lesson+1}/{tutorialSteps}</b></span>
        <AnimatedProgress label="Tiến độ hướng dẫn" value={lesson+1} max={tutorialSteps}/>
        <button onClick={menu}>Bỏ qua hướng dẫn</button>
      </div>
        : <div className="shift-bar"><span><Icon name="timer"/> HÔM NAY <b>{shiftDate}</b></span><span><Icon name="document"/> HỒ SƠ <b>{code(index)}</b></span><span><Icon name="check"/> ĐÃ XỬ LÝ <b>{done}/{cases.length}</b></span><span>ĐIỂM <b><CountUp value={total} format={formatPoints}/>/500</b></span><AnimatedProgress label="Tiến độ xử lý hồ sơ" max={cases.length} value={done}/><SystemStatus/></div>}
      <div className="workspace">
        <section className="panel reception paper"><div className="panel-heading">PHIẾU TIẾP NHẬN</div><div className="panel-body">
          <div className="case-meta eyebrow"><span>{game.caseId ?? code(index)}</span><time dateTime={shiftDate.split('/').reverse().join('-') + 'T' + game.time}>{shiftDate} · {game.time}</time><span>LEVEL {game.level}</span></div><h2>{game.title}</h2><p>{game.topic}</p>
          {practice && lesson === 0 ? <>
            <TutorialCue step={1}>Mở phiếu tiếp nhận để xem Trịnh An cần hỗ trợ việc gì.</TutorialCue>
            <button className="primary tutorial-target" onClick={() => advance(0)}>Mở hồ sơ tiếp nhận</button>
          </> : <>
            <div className="person"><Portrait index={index}/><div><strong>{game.name}</strong><p>{game.age} tuổi · {game.job}</p></div></div>
            <h3>Lời trình báo</h3><p className="quote">{game.report}</p><h3>Yêu cầu hỗ trợ</h3><p>{game.request}</p>
            <h3>Tài liệu bàn giao</h3>{game.handedOver ? <ul className="handed-over">{game.handedOver.map(item=><li key={item}>{item}</li>)}</ul> : <p>{initial[index]}</p>}{game.questions.length > 0 && <h3>Ghi chú phỏng vấn</h3>}
            {game.questions.map(([question,answer],i) => <div className="question" key={question}>
              <button onClick={() => update(value => value.answers.includes(i) ? value : {...value,answers:[...value.answers,i]})}>{question}</button>
              {session.answers.includes(i) && <p>{answer}</p>}</div>)}
          </>}
        </div></section>
        <section className="panel investigation"><div className="panel-heading">BÀN ĐIỀU TRA <span>{game.totalDocuments ?? session.found.length} tài liệu</span></div>
          <div className="tool-bar">{practice && ((lesson === 1 && tool !== 'phone') || (lesson === 2 && tool !== 'directory')) &&
            <TutorialCue step={lesson+1}>{lesson === 1 ? 'Mở Điện thoại để tìm tin nhắn Trịnh An nhận được.' : 'Mở Danh bạ để tìm đầu mối xác minh giờ mở cửa.'}</TutorialCue>}
            {game.tools.map(id => <button key={id} title={tools[id][1]} aria-pressed={id === tool} data-tutorial-target={!!practice && ((lesson === 1 && id === 'phone') || (lesson === 2 && id === 'directory')) && id !== tool} className={id === tool ? 'selected' : ''} onClick={() => switchTool(id)}>
            <Icon name={id}/> {tools[id][1]}</button>)}</div>
          <div className="panel-scroll investigation-body" ref={toolScroll} key={instance}>
          <div className="tool-area">{!tool && <div className="idle"><div className="terminal-radar" aria-hidden="true"><Icon name="shield"/></div><small>INVESTIGATION TERMINAL</small><h2>Ứng dụng điều tra</h2><p>Chọn một công cụ để mở hồ sơ liên quan.</p></div>}
            {game.tools.map(id => <div hidden={id !== tool} key={id}><ChapterTool game={game} tool={id} collect={collect} found={session.found} tutorialStep={practice && id === tool ? lesson : undefined}/></div>)}</div>
          {session.found.length > 0 && <details className="evidence" open={practice && lesson >= 3 ? true : undefined}>
            <summary>Tài liệu đã thu thập ({collectedEvidenceGroups(game.caseId,session.found).length} nhóm)</summary>
            <CollectedEvidenceItems groups={collectedEvidenceGroups(game.caseId,session.found)} render={id => game.evidence[id] &&
              <div className="tutorial-evidence-row" key={id}>
                {practice && lesson === 3 && id === 'directory' && <TutorialCue step={4}>Mở phản hồi của Quầy Bạn đọc trong tài liệu đã thu thập để đối chiếu với tin nhắn.</TutorialCue>}
                <EvidencePreview doc={game.evidence[id]} label={game.evidence[id].title} row guided={!!practice && lesson === 3 && id === 'directory'}
                  onOpen={practice && id === 'directory' ? () => advance(3) : undefined}/>
              </div>}/>
          </details>}</div>
        </section>
        <section className="panel claims"><div className="panel-heading">SỔ TAY KIỂM CHỨNG</div><div className="panel-body">
          {practice && lesson < 5 ? <>
            {lesson === 4 && <TutorialCue step={5}>Mở sổ tay để ghi lại kết quả đối chiếu.</TutorialCue>}
            <button disabled={lesson < 4} data-tutorial-target={lesson === 4} className="primary" onClick={() => advance(4)}>Mở sổ tay kiểm chứng</button>
          </> :
            <Notebook key={instance} game={game} found={session.found} findings={session.findings} active={session.active}
              onSelect={active => update(value => ({...value,active}))} onEdit={edit}
              tutorialStep={practice ? lesson : undefined}/>}
        </div>
          <div className="handoff">
            {practice && lesson === 7 && <TutorialCue step={8}>{session.verdict ? 'Nộp báo cáo để xem kết quả và cách xử lý phù hợp.' : 'Chọn cách xử lý để trả lời yêu cầu của Trịnh An.'}</TutorialCue>}
            <label>{game.caseId==='CASE-005' ? 'Kết luận hồ sơ' : handlingLabel}
              <select data-tutorial-target={!!practice && lesson === 7 && !session.verdict} value={session.verdict} disabled={!!practice && lesson < 7} onChange={event => update(value => ({...value,verdict:event.target.value as Verdict|''}))}>
                <option value="">{game.caseId==='CASE-005' ? 'Chọn kết luận' : handlingLabel}</option>
                {(Object.keys(game.verdictOptions ?? verdicts) as Verdict[]).map(id => <option key={id} value={id}>{game.verdictOptions?.[id] ?? id}</option>)}
              </select>
            </label>
            <button className="primary full" data-tutorial-target={!!practice && !!session.verdict} disabled={!session.verdict} onClick={() => incomplete ? setOverlay('submit') : submit()}>Nộp báo cáo</button>
          </div>
        </section>
      </div>
    </main>}
    {screen === 'report' && report && <AfterAction game={game} index={index} code={code(index)} report={report} practice={!!practice}
      onNext={next}
      onArchive={!practice ? start : undefined}/>}
    {screen === 'archive-report' && latest[archivedCase] && <AfterAction game={cases[archivedCase]} index={archivedCase}
      code={code(archivedCase)} report={latest[archivedCase]} practice={false} onArchive={start}/>}
    {screen === 'summary' && <main className="interstitial report aar shift-summary">
      <section className="aar-overview">
        <span className="case-completed-stamp"><span>SHIFT</span>{' '}<span>COMPLETED</span></span>
        <div className="aar-title">
          <div className="eyebrow">CHAPTER 01 / TỔNG KẾT CA TRỰC</div>
          <RankMedal grade={rank(total/cases.length)}/>
          <div className="aar-rating"><strong><CountUp value={total} format={formatPoints}/><small>/{cases.length*100}</small></strong></div>
          <h1>Hết ca trực</h1>
          <p>{done}/{cases.length} hồ sơ đã xử lý</p>
        </div>
        <dl className="score-strip">{latest.map((entry,i) => {
          if (!entry) return null
          const points = evaluate(cases[i],i,entry).total
          return <div key={i}><dt>{code(i)} · {cases[i].title}</dt><dd>{formatPoints(points)}/100</dd>
            <AnimatedProgress label={`Điểm ${cases[i].title}`} value={points} max={100}/>
          </div>
        })}</dl>
      </section>
      <section className="aar-guidance">
        <h2><Icon name="shield"/>Hướng dẫn người dân</h2>
        {latest.map((entry,i) => entry && briefs[i].guidance.length > 0 && <details className="aar-claim" key={i}>
          <summary>{cases[i].topic}</summary>
          <GuidanceList steps={briefs[i].guidance}/>
        </details>)}
      </section>
      <button className="primary full" onClick={start}>Hồ sơ vụ việc</button>
    </main>}
    {screen==='desk' && toast && <EvidenceToast key={toast.id} id={toast.id} title={toast.title}/>}
    {caseIntro!==null && <CaseLoading game={scenarios[caseIntro]} code={code(caseIntro)} date={shiftDate} onReveal={revealDesk} onDismiss={dismissCaseIntro}/>}
    {overlay === 'rules' && <FieldGuide onClose={()=>setOverlay(null)}/>}
    {overlay && overlay !== 'rules' && <TerminalDialog label="Ca trực" onDismiss={()=>setOverlay(null)}><section className="overlay">
      <button className="close" aria-label="Đóng" onClick={() => setOverlay(null)} autoFocus>×</button>
      {overlay === 'pause' && <><h2>Ca trực đang tạm dừng</h2><div className="toolbar"><button onClick={menu}>Menu chính</button><button className="primary" onClick={() => setOverlay(null)}>Tiếp tục</button></div></>}
      {overlay === 'chapter' && <><h2>Bắt đầu Chapter 01 mới?</h2><p>Năm vụ đã thay kịch bản. Bản lưu cũ được giữ trong trình duyệt, điểm và nhận định cũ không chuyển sang bộ vụ mới.</p><div className="toolbar"><button onClick={() => setOverlay(null)}>Quay lại</button><button className="primary" onClick={() => {setChapterConsent(false);setOverlay(null);setScreen('archive')}}>Xác nhận bắt đầu lại</button></div></>}
      {overlay === 'submit' && <><h2>Nộp với ghi nhận còn thiếu?</h2><p>Một số lời khai chưa có đánh giá hoặc tài liệu đi kèm. Bạn có thể nộp hồ sơ với thông tin hiện có.</p><div className="toolbar"><button onClick={() => setOverlay(null)}>Quay lại sổ tay</button><button className="primary" onClick={submit}>Xác nhận nộp</button></div></>}
    </section></TerminalDialog>}
    {loginModal.open && <LoginDialog reason={loginModal.reason} onSuccess={acc => {
      setAccount(acc)
      const pending = loginModal.pendingScreen
      setLoginModal({ open: false })
      if (pending) { setScreen(pending); window.scrollTo(0, 0) }
    }} onGuest={() => setLoginModal({ open: false })} />}
  </div>
}
createRoot(document.getElementById('root')!).render(<NotificationProvider><App/></NotificationProvider>)
