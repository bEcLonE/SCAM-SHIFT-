import { DynamicEvidence } from './ai-evidence-renderer'
import { ReliefThumbnail } from './relief-thumbnail'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Evidence } from '../game/cases'
import { artifacts, hospitalLookup, hospitalVoucher, verificationTopics } from '../game/evidence-artifacts'
import type { Artifact } from '../game/evidence-artifacts'
import { Icon } from '../ui/presentation'
import { artifactFor } from './tool-templates'
import { CustomEvidenceTemplate } from './custom-evidence-template'

type CollectedGroup = {id:string;title?:string;items:string[]}
const collectedGroupDefinitions = [
  {id:'L1-P01',title:'Email và thông báo học phí',children:['L1-D01'],keepParent:true},
  {id:'L2-C01',title:'Phản hồi Nhân sự Apex',children:verificationTopics['L2-C01']},
  {id:'L3-C01',title:'Phản hồi hỗ trợ định danh',children:verificationTopics['L3-C01']},
  {id:'L4-D02',title:'Phiếu viện phí và kết quả tra cứu',children:['L4-B01'],keepParent:true},
  {id:'L5-M01',title:'Nguồn gốc tư liệu',children:verificationTopics['L5-M01']},
  {id:'L5-C01',title:'Phản hồi Ban Cứu trợ',children:verificationTopics['L5-C01']},
  {id:'L5-D01',title:'Công văn và bản lưu',children:['L5-B04'],keepParent:true}
]
export function collectedEvidenceGroups(caseId:string|undefined,found:string[],selected:string[]=[]):CollectedGroup[] {
  if (!caseId) return found.map(id=>({id,items:[id]}))
  const seen = new Set<string>()
  return found.flatMap(id=>{
    const group = collectedGroupDefinitions.find(item=>item.id===id || item.children.includes(id))
    if (!group) return [{id,items:[id]}]
    if (seen.has(group.id)) return []
    seen.add(group.id)
    const children=group.children.filter(child=>found.includes(child))
    const items=group.keepParent || children.length===0 || selected.includes(group.id)
      ? [group.id,...children].filter(item=>found.includes(item)) : children
    return [{id:group.id,title:group.title,items}]
  })
}

export function CollectedEvidenceItems({groups,render,selected}:{groups:CollectedGroup[];render:(id:string)=>ReactNode;selected?:string[]}) {
  return groups.map(group=>{
    if (!group.title) return group.items.map(render)
    const count = group.items.filter(id=>selected?.includes(id)).length
    return <details className="collected-evidence-group" key={group.id} data-selected={count>0}>
      <summary>
        <span className="evidence-folder-icon"><Icon name="folder" className="folder-closed"/><Icon name="folder-open" className="folder-open"/></span>
        <span><strong>{group.title}</strong><small>{selected ? `${count}/${group.items.length} tài liệu đã chọn` : `${group.items.length} tài liệu`}</small></span>
        <span className="evidence-folder-count" aria-hidden="true">{group.items.length}</span>
        <span className="evidence-folder-chevron" aria-hidden="true"/>
        {!!count && <span className="evidence-folder-progress" aria-hidden="true"><i style={{transform:`scaleX(${count/group.items.length})`}}/></span>}
      </summary>
      <div className="evidence-folder-items">{group.items.map(render)}</div>
    </details>
  })
}

function Rows({fields,paragraphs}: {fields?:[string,string][];paragraphs?:string[]}) {
  return <>
    {fields && <dl className="artifact-fields">{fields.map(([label,value],i)=><div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
    {paragraphs?.map(text=><p key={text}>{text}</p>)}
  </>
}

type VerificationQuestion = {doc:Evidence;collected:boolean;collect:()=>void}
function VerificationTopics({questions,responseLabel,media=false}:{questions:VerificationQuestion[];responseLabel:string;media?:boolean}) {
  const [expanded,setExpanded]=useState(()=>questions.filter(item=>item.collected).map(item=>item.doc.id))
  return <section className={media?'hr-verification media-inspector':'hr-verification'}>
    <h4>{media?'Đối chiếu từng tệp':'Chọn nội dung cần xác minh'}</h4>
    {questions.map(({doc,collected,collect})=>{
      const open=expanded.includes(doc.id)
      return <div key={doc.id} className={media?'media-source-card':undefined}>
        {media && <><strong><Icon name="media"/> {doc.title}</strong><small>{doc.summary}</small><small>Chú thích trên bài đăng: Bản Xanh, 25/11/2026</small></>}
        <button className="finance-verify" aria-expanded={open} onClick={()=>{
          if (!collected) collect()
          setExpanded(open?expanded.filter(id=>id!==doc.id):[...expanded,doc.id])
        }}>{collected && <Icon name="check"/>}{media?(open?'Ẩn kết quả truy xuất':'Truy xuất nguồn gốc'):doc.summary}</button>
        {open && <section className="artifact-section finance-call">
          <h4>{responseLabel}</h4><p>{doc.text}</p>
          <small role="status">Đã thu thập thông tin xác minh</small>
        </section>}
      </div>
    })}
    <p>Đã xác minh {questions.filter(item=>item.collected).length}/{questions.length} nội dung</p>
  </section>
}

function DonationPattern({label='Mã QR quyên góp'}:{label?:string}) {
  const cells=Array.from({length:441},(_,i)=>[i%21,Math.floor(i/21)])
  return <svg viewBox="-2 -2 25 25" role="img" aria-label={label} shapeRendering="crispEdges">
    <path fill="white" d="M-2-2h25v25H-2z"/>
    {cells.map(([x,y],i)=>{
      if ((x<8 && (y<8 || y>12)) || (x>12 && y<8) || (x>=8 && x<=12 && y>=8 && y<=12)) return null
      return ((x*x+3*y*y+7*x*y+11*x+5*y)%17<8) && <rect key={i} x={x} y={y} width="1" height="1" fill="#17242d"/>
    })}
    {[[0,0],[14,0],[0,14]].map(([x,y])=><g key={x+','+y} transform={`translate(${x} ${y})`}><rect width="7" height="7" fill="#17242d"/><rect x="1" y="1" width="5" height="5" fill="white"/><rect x="2" y="2" width="3" height="3" fill="#17242d"/></g>)}
  </svg>
}

function FundraiserPost() {
  return <article className="artifact-social-post">
    <header><span className="social-avatar" aria-hidden="true">NC</span><div><strong>Nhịp Cầu Nhân Ái 24h</strong><small>25/11/2026 · 07:30 · Công khai</small></div></header>
    <h4>Hướng về Bản Xanh — Chung tay vì đồng bào vùng lũ</h4>
    <p>Trận lũ quét đêm qua gây thiệt hại cho người dân xã Bản Xanh. Nhóm đang vận động kinh phí mua thực phẩm, nước sạch và nhu yếu phẩm.</p>
    <p>Các tư liệu dưới đây được ghi nhận tại Bản Xanh sáng nay. Chiến dịch đã được địa phương xác nhận theo công văn số 88/CV-UBND.</p>
    <div className="fundraiser-media">{[0,1,2,3].map(scene=><ReliefThumbnail key={scene} scene={scene}/>)}</div>
    <div className="fundraiser-file"><span><Icon name="document"/></span><div><strong>Cong-van-88-CV-UBND.pdf</strong><small>Tệp đính kèm · PDF</small></div></div>
    <div className="fundraiser-qr"><DonationPattern/></div>
    <footer><span>8.400 lượt thích</span><span>2.600 lượt chia sẻ</span></footer>
  </article>
}

function SocialShare({rebuttal}:{rebuttal:boolean}) {
  if(rebuttal) return <article className="artifact-social-post">
    <header><span className="social-avatar" aria-hidden="true">ST</span><div><strong>Sự Thật Mạng</strong><small>25/11/2026 · 08:30 · Công khai</small></div></header>
    <h4>Cảnh báo: Vụ lũ quét Bản Xanh là tin bịa đặt!</h4>
    <p>Tôi đối chiếu tư liệu của bài kêu gọi và phát hiện một số hình ảnh đã xuất hiện từ tháng 9/2024, không liên quan đến Bản Xanh.</p>
    <p>Như vậy, vụ lũ quét đêm qua chỉ là câu chuyện được dựng lên để kêu gọi chuyển tiền. Mọi người hãy chia sẻ để cảnh giác.</p>
    <footer><span>1.200 lượt thích</span><span>830 lượt chia sẻ</span></footer>
  </article>
  return <article className="artifact-social-post">
    <header><span className="social-avatar" aria-hidden="true">MT</span><div><strong>Minh Trí</strong><small>500.000 người theo dõi · 25/11/2026 · 08:00</small></div></header>
    <p>Thương bà con Bản Xanh quá, mọi người chung tay nhé!</p>
    <div className="shared-post"><strong>Nhịp Cầu Nhân Ái 24h</strong>
      <small>Bài viết được chia sẻ</small><p>Hướng về Bản Xanh</p>
    </div>
    <footer><span>24.000 lượt thích</span><span>3.200 lượt chia sẻ</span></footer>
  </article>
}

const archivedFields:[string,string][] = [['Số văn bản','88/CV-UBND'],['Ngày ban hành','15/10/2025'],['Đơn vị được xác nhận','Hội Chữ thập đỏ tỉnh'],['Mục đích','Tiếp nhận hàng cứu trợ tháng 10/2025']]

function RecordLookup({collect,archive=false}:{collect:()=>void;archive?:boolean}) {
  const [code,setCode]=useState('')
  const [result,setResult]=useState<'match'|'missing'|null>(null)
  return <form className="hospital-lookup" onSubmit={event=>{
    event.preventDefault()
    const matches=code.trim().toUpperCase()===(archive?'88/CV-UBND':hospitalVoucher)
    setResult(matches?'match':'missing')
    if(matches) collect()
  }}>
    <h4>{archive?'Tra cứu bản lưu văn bản':'Tra cứu phiếu tạm ứng viện phí'}</h4>
    <label>{archive?'Số công văn':'Mã phiếu viện phí'} <input value={code} required onChange={event=>{setCode(event.target.value);setResult(null)}} /></label>
    <button type="submit">{archive?'Tra cứu văn bản':'Tra cứu'}</button>
    {result==='match' && <section className="artifact-section" aria-live={archive?'polite':undefined}>
      <h4>{archive?'Văn bản năm 2025':'Kết quả tra cứu'}</h4>
      <Rows fields={archive?archivedFields:hospitalLookup}/>
      {!archive && <small role="status">Đã thu thập kết quả tra cứu</small>}
    </section>}
    {result==='missing' && <p role="status">{archive?'Không tìm thấy hồ sơ khớp tiêu chí tra cứu.':'Không tìm thấy phiếu viện phí. Vui lòng kiểm tra lại mã phiếu.'}</p>}
  </form>
}

function DonationQr({collect}:{collect:()=>void}) {
  const [checked,setChecked]=useState(false)
  return <div className="hospital-lookup">
    <div className="donation-qr"><DonationPattern/></div>
    <button type="button" aria-expanded={checked} onClick={()=>{if(!checked)collect();setChecked(!checked)}}>Kiểm tra mã QR</button>
    {checked && <section className="artifact-section">
      <h4>Thông tin người thụ hưởng</h4>
      <Rows fields={ [['Ngân hàng','SIM BANK'],['Chủ tài khoản','DO HOANG PHUC'],['Mã tài khoản','BANK-DEMO-005'],['Loại tài khoản','Cá nhân'],['Nội dung','UNG HO BAN XANH']] }/>
      <small role="status">Chưa thực hiện giao dịch</small>
    </section>}
  </div>
}

function ArtifactBody({doc,artifact,onVerify}:{doc:Evidence;artifact:Artifact;onVerify:()=>void}) {
  const [section,setSection] = useState(0)
  const [showVerification,setShowVerification] = useState(false)
  if (artifact.kind === 'chat') return <figure className="artifact-chat">
    <figcaption><small>{artifact.masthead}</small><strong>{artifact.heading}</strong></figcaption>
    <div className="artifact-messages">
      {artifact.messages.map(([sender,time,body,receipt],i)=><div className="artifact-message" key={i}>
        <span className="message-avatar" aria-hidden="true">{sender.charAt(0)}</span>
        <div className="message-bubble"><div className="message-meta"><strong>{sender}</strong><time>{time}</time></div>
          <p>{body}</p>
          {receipt && <details className="receipt"><summary>Ảnh biên lai · 350.000 đ</summary>
            <div className="receipt-image"><strong>Biên lai chuyển khoản</strong>
              <Rows fields={[[ 'Số tiền','350.000 đ'],['Từ','TRAN MINH ANH'],['Đến',receipt],['Giờ giao dịch',time]]}/>
            </div>
          </details>}
        </div>
      </div>)}
    </div>
  </figure>
  const current = artifact.sections?.[section]
  if(doc.id==='L5-B01') return <article className="local-bulletin">
    <header><Icon name="browser"/> Bản tin địa phương</header>
    <h3>{artifact.heading}</h3>
    <time dateTime="2026-11-25T06:45">25/11/2026 · 06:45</time>
    <ReliefThumbnail scene={0}/>
    <Rows paragraphs={artifact.paragraphs}/>
    <Rows fields={artifact.fields}/>
  </article>
  return <article className={'artifact-sheet artifact-'+artifact.kind+(doc.id === 'L3-M01' ? ' artifact-device' : '')}>
    <header className="artifact-masthead">{artifact.kind === 'browser' && <span aria-hidden="true">‹　↻　</span>}{artifact.masthead}</header>
    <div className="artifact-content">
      <h3>{artifact.heading}</h3>
      {artifact.sections && <nav className="artifact-nav" aria-label="Mục tài liệu">
        {artifact.sections.map(({label},i)=>
          <button key={label} aria-pressed={i===section} onClick={()=>setSection(i)}>{label}</button>)}
      </nav>}
      <Rows fields={artifact.fields} paragraphs={artifact.paragraphs}/>
      {doc.id==='L4-B01' && <RecordLookup collect={onVerify}/>}
      {doc.id==='L5-B04' && <RecordLookup collect={onVerify} archive/>}
      {doc.id==='L5-M02' && <DonationQr collect={onVerify}/>}
      {doc.id==='L4-M01' && <details className="call-transcript">
        <summary>Xem nội dung cuộc gọi</summary>
        <small>Nội dung do chị My thuật lại khi tiếp nhận hồ sơ</small>
        <p><strong>Người gọi tự nhận là anh Bảo:</strong> My ơi, điện thoại anh hết pin nên anh mượn máy anh Long gọi cho em. Anh Tuấn vừa gặp tai nạn, giờ đang ở bệnh viện.</p>
        <p><strong>My:</strong> Anh Bảo hả? Sao hình với tiếng bị giật vậy anh?</p>
        <p><strong>Người gọi:</strong> Em xem giúp anh phiếu tạm ứng viện phí nhé. Anh cần em hỗ trợ thanh toán 15 triệu, lát anh giải thích thêm.</p>
      </details>}
      {doc.id==='L4-M01' && <>
        <div className="fundraiser-file"><span><Icon name="document"/></span><div><strong>PhieuTamUng_VP042.pdf</strong><small>Tệp được gửi lúc 22:16</small></div></div>
        <p><strong>Ghi chú của My:</strong> Tài khoản gọi đến không phải Zalo của anh Bảo. Khuôn mặt và giọng nói khá giống anh, nhưng hình ảnh bị giật và âm thanh không đồng bộ.</p>
      </>}
      {artifact.verification && <>
        <button className="finance-verify" aria-expanded={showVerification} onClick={()=>{
          if (!showVerification) onVerify()
          setShowVerification(!showVerification)
        }}><Icon name="phone"/>{doc.id==='L4-C01' ? (showVerification?'Thu gọn nội dung cuộc gọi':'Gọi lại anh Bảo') : (showVerification?'Đóng nội dung xác minh':'Liên hệ xác minh thông báo')}</button>
        {showVerification && <section className={doc.id==='L4-C01'?'artifact-section finance-call familiar-callback':'artifact-section finance-call'}>
          <h4>Nội dung cuộc gọi</h4>
          {artifact.verification.map(([speaker,body],i)=><div key={i}><strong>{speaker}</strong><p>{body}</p></div>)}
          <small role="status">{doc.id==='L4-C01'?'Đã thu thập nội dung cuộc gọi xác minh':'Đã thu thập phản hồi xác minh'}</small>
        </section>}
      </>}
      {current && (doc.id==='L5-P01' && section===0 ? <FundraiserPost/> : doc.id==='L5-B03' ? <SocialShare rebuttal={section===1}/> :
        <section className="artifact-section"><h4>{current.label}</h4><Rows fields={current.fields} paragraphs={current.paragraphs}/></section>)}
      {doc.id==='L5-B02' && <footer className="relief-seal"><span>UBND xã Bản Xanh<strong>Bản chính thức</strong></span></footer>}
      {doc.stampText && <footer className="artifact-signature">
        {doc.id==='L2-D02' ? <><span>Đại diện bên A<i>Trần Minh Anh</i></span><span>Đại diện bên B<i>Chưa ký</i></span></> :
          artifact.kind === 'paper' && <span>Ký xác nhận<i aria-hidden="true">N. H.</i></span>}
        <strong>{doc.stampText}</strong>
      </footer>}
    </div>
  </article>
}

export function EvidencePreview({doc,label='Phóng to chi tiết',onOpen,isNew=false,questions,row=false,guided=false}:{doc:Evidence;label?:string;onOpen?:()=>void;isNew?:boolean;questions?:VerificationQuestion[];row?:boolean;guided?:boolean}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open,setOpen] = useState(false)
  const [collected,setCollected] = useState(false)
  const artifact = artifacts[doc.id]
  const verifies = !doc.custom && (['L4-B01','L5-B04','L5-M02'].includes(doc.id) || !!questions || (artifact && 'verification' in artifact && !!artifact.verification))
  useEffect(()=>{
    if (open && !dialog.current?.open) dialog.current?.showModal()
  },[open])
  return <>
    <button className={row?'collected-document-row':undefined} data-tutorial-target={guided} onClick={()=>{setCollected(isNew && !verifies);setOpen(true);if (!verifies) onOpen?.()}}>
      {row && <span className="collected-document-icon"><Icon name={doc.id==='L1-P01'?'mail':doc.tool ?? 'document'}/></span>}
      <span>{label}</span>{row && <span className="collected-document-arrow" aria-hidden="true">›</span>}
    </button>
    {open && <dialog ref={dialog} className="level-document-dialog artifact-dialog" onClose={()=>setOpen(false)} aria-label={doc.title}>
      <header className="document-dialog-heading"><h2>{doc.title}</h2><button onClick={()=>dialog.current?.close()} aria-label="Đóng chi tiết" autoFocus>×</button></header>
      {collected && !doc.custom && <div role="status" className="artifact-collected">Đã thu thập bằng chứng · {doc.id}</div>}
      {(doc.id!=='L5-M01' || !questions) && (doc.custom?.designMode==='ai' ? (doc.custom.aiLayout ? <DynamicEvidence input={doc.custom} layout={doc.custom.aiLayout}/> : <p>Chưa lưu giao diện AI hợp lệ.</p>) : doc.custom ? <CustomEvidenceTemplate doc={doc.custom} qr={<DonationPattern label="Mã QR mô phỏng"/>} fallback={<ArtifactBody doc={{...doc,id:`CUSTOM-${doc.id}`}} artifact={artifactFor(doc.custom)} onVerify={()=>{}}/>}/> : artifact ? <ArtifactBody doc={doc} artifact={artifact} onVerify={()=>{if(isNew) onOpen?.()}}/> : <p>{doc.text}</p>)}
      {questions && <VerificationTopics questions={questions} media={doc.id==='L5-M01'} responseLabel={
        doc.id==='L5-M01'?'Kết quả truy xuất':doc.id==='L5-C01'?'Phản hồi từ Ban Cứu trợ':
        doc.id==='L2-C01'?'Phản hồi từ bộ phận Nhân sự':'Phản hồi từ nhân viên hỗ trợ'}/>}
    </dialog>}
  </>
}
