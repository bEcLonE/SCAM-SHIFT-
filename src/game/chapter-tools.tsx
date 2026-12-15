import type { Case, Tool } from './cases'
import { EvidencePreview } from '../evidence/evidence-preview'
import { Icon } from '../ui/presentation'
import { verificationTopics } from './evidence-artifacts'
import { TutorialCue } from './tutorial-cue'

const labels:Partial<Record<Tool,string>> = {
  browser:'Trình duyệt',document:'Văn bản',phone:'Điện thoại',media:'Tư liệu',directory:'Danh bạ'
}
const types:Partial<Record<Tool,string>> = {
  browser:'Trang lưu trong hồ sơ',document:'Văn bản đính kèm',phone:'Bản lưu liên lạc',media:'Tệp tư liệu',directory:'Hồ sơ liên hệ'
}

export function ChapterTool({game,tool,collect,found,tutorialStep}:{game:Case;tool:Tool;collect:(id:string)=>void;found:string[];tutorialStep?:number}) {
  const topicIds = Object.values(verificationTopics).flat()
  const documents = Object.values(game.evidence).filter(item=>item.tool === tool && !topicIds.includes(item.id))
  return <div className={'sim chapter-sim level-documents tool-'+tool}>
    <div className="app-brand"><Icon name={tool}/>{labels[tool]}</div>
    <div className="app-content">
      {documents.length === 0 ? <p>Không có dữ liệu ở tab này</p> :
        documents.map(item=><article className="chapter-record" key={item.id} data-collected={found.includes(item.id)}>
          <small className="artifact-file-type"><Icon name={tool}/>{types[tool]} · {item.id}
            {found.includes(item.id) && <span className="collected-label">Đã lưu</span>}</small>
          <h3>{item.title}</h3>
          {tutorialStep === 1 && tool === 'phone' && <TutorialCue step={2}>Đọc tin nhắn và ghi nhớ giờ mở cửa được nhắc đến.</TutorialCue>}
          {tutorialStep === 2 && tool === 'directory' && <TutorialCue step={3}>Liên hệ Quầy Bạn đọc để kiểm tra lịch mở cửa hôm nay.</TutorialCue>}
          <EvidencePreview doc={item} label={item.id==='directory' ? 'Liên hệ xác minh' : undefined} onOpen={()=>collect(item.id)} isNew={!found.includes(item.id)}
            guided={(tutorialStep === 1 && tool === 'phone') || (tutorialStep === 2 && tool === 'directory')}
            questions={verificationTopics[item.id]?.map(id=>({doc:game.evidence[id],collected:found.includes(id),collect:()=>collect(id)}))}/>
        </article>)}
    </div>
  </div>
}
