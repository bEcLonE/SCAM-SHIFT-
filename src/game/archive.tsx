import { cases } from './cases'
import { AnimatedProgress, Icon } from '../ui/presentation'
import { caseCode, rank, unlocked } from './progression'
import type { Progress } from './progression'
import { evaluate, formatPoints } from './scoring'
import { DossierArt } from '../ui/dossier-art'

const upcomingSilhouettes = [
  'M10 26l-3 3a6 6 0 0 1-8-8l10-10a6 6 0 0 1 8 0m-3 8 3-3a6 6 0 0 1 8 8L15 34a6 6 0 0 1-8 0',
  'M3 10h34v22H3zM3 16h34M8 26h10',
  'M10 3h20v34H10zM17 32h6M16 8h8',
  'M3 9h34v23H3zM15 15l-5 5 5 5m10-10 5 5-5 5',
  'M20 4a16 16 0 1 0 0 32 16 16 0 1 0 0-32Zm0 0v32M4 20h32M9 9l22 22m0-22L9 31'
]

export function CaseArchive({progress,onOpen,onReport,onMenu,recentlyUnlocked}:{progress:Progress;recentlyUnlocked?:number|null;onOpen:(i:number)=>void;onReport:(i:number)=>void;onMenu:()=>void}) {
  return <main className="interstitial case-archive screen-enter">
    <div className="archive-heading"><h1>Hồ sơ vụ việc</h1><div className="archive-progress"><span>{progress.entries.filter(item=>item?.latest).length}/{cases.length} hồ sơ hoàn thành</span>
      <AnimatedProgress label="Tiến độ hoàn thành hồ sơ" value={progress.entries.filter(item=>item?.latest).length} max={cases.length}/></div></div>
    <section className="archive-chapter" aria-labelledby="archive-chapter-one">
    <h2 className="eyebrow" id="archive-chapter-one">CHAPTER 01</h2>
    <ol className="archive-list">{cases.map((game,i) => {
      const entry = progress.entries[i]
      const locked = !unlocked(progress,i)
      const state = locked ? 'LOCKED' : entry?.draft ? 'IN_PROGRESS' : entry?.latest ? 'COMPLETED' : 'AVAILABLE'
      const label = {LOCKED:'Chưa mở khóa',AVAILABLE:'Có thể bắt đầu',IN_PROGRESS:'Đang chơi',COMPLETED:'Đã hoàn thành'}[state]
      return <li key={game.title} className="archive-file" data-state={state} data-case={i} data-recent={i===recentlyUnlocked}>
        <div className="case-art" aria-hidden="true"><div className="case-art-grid"/><DossierArt index={i}/>
          {locked && <Icon className="case-lock" name="lock"/>}{state==='COMPLETED' && <span className="completed-mark">COMPLETED</span>}</div>
        <div className="archive-description"><div className="eyebrow">{caseCode(i)} · LEVEL {game.level}</div><h2>{game.title}</h2><p>{game.topic}</p></div>
        <div className="archive-status"><div className="archive-status-line"><strong>{label}</strong>
          {entry?.draft && <small>{entry.draft.findings.filter(item=>item.status!=='UNASSESSED').length}/{game.claims.length} nhận định</small>}
        </div>
          {locked && <small>Hoàn thành {caseCode(i-1)} để mở khóa.</small>}
        </div>
        {entry?.latest && <div className="archive-latest-score">
          <div><span>Cao nhất</span><strong aria-label={entry.best===undefined ? undefined : `${formatPoints(entry.best)} trên 100, hạng ${rank(entry.best)}`}>
            {formatPoints(entry.best ?? evaluate(game,i,entry.latest).total)}<small>/100</small></strong></div>
          <div><span>Gần nhất</span><strong>{formatPoints(evaluate(game,i,entry.latest).total)}<small>/100</small></strong></div>
        </div>}
        <div className="archive-actions">
          <button className={locked?'':'primary'} disabled={locked} aria-label={(locked ? 'Chưa mở khóa' : entry?.draft ? 'Tiếp tục' : entry?.latest ? 'Chơi lại' : 'Bắt đầu') + ' ' + caseCode(i)} onClick={() => onOpen(i)}>
            {locked ? 'Đã khóa' : entry?.draft ? 'Tiếp tục' : entry?.latest ? 'Chơi lại' : 'Bắt đầu'}
          </button>
          {entry?.latest && <button className="archive-report-button" aria-label={`Xem báo cáo gần nhất ${caseCode(i)}`} title="Xem báo cáo gần nhất" onClick={()=>onReport(i)}>
            <Icon name="document"/>
          </button>}
        </div>
      </li>
    })}</ol>
    </section>
    <section className="archive-chapter archive-upcoming" aria-labelledby="archive-chapter-two">
      <h2 className="eyebrow" id="archive-chapter-two">CHAPTER 02</h2>
      <ol className="archive-list" start={cases.length+1}>
      {upcomingSilhouettes.map((silhouette,i)=>{
      const level = cases.length+i+1
      const code = 'CASE-'+String(level).padStart(3,'0')
      return <li key={code} className="archive-file" data-state="LOCKED" data-upcoming>
        <div className="case-art" aria-hidden="true">
          <div className="case-art-grid"/>
          <svg className="upcoming-silhouette" viewBox="-4 0 48 40" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"><path d={silhouette}/></svg>
          <Icon className="upcoming-lock" name="lock"/>
          <span className="upcoming-classified">CLASSIFIED</span>
        </div>
        <div className="archive-description">
          <div className="eyebrow">{code} · LEVEL {level}</div>
          <h2>UNKNOWN CASE</h2>
          <p>Hồ sơ chưa công bố</p>
        </div>
        <div className="archive-status"><strong>Đã khóa</strong></div>
        <div className="upcoming-banner">COMING SOON</div>
        <div className="archive-actions"><button disabled aria-label={`${code} chưa phát hành`}>Chưa mở khóa</button></div>
      </li>
      })}</ol>
    </section>
    <button onClick={onMenu}>← Bảng hồ sơ</button>
  </main>
}
