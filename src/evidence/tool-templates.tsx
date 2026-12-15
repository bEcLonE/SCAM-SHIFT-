import { Icon } from '../ui/presentation'
import type { CustomDocument, ToolKind } from '../studio/custom-cases'
import { toolNames } from '../studio/custom-cases'
import { EvidencePreview } from './evidence-preview'
import type { Evidence, Tool } from '../game/cases'
import type { Artifact } from '../game/evidence-artifacts'

export const toolFor = (kind:ToolKind):Tool => kind==='sms'||kind==='chat'?'phone':kind
export const evidenceFor = (doc:CustomDocument):Evidence => ({id:doc.id,title:doc.title,text:doc.data.body||'',tool:toolFor(doc.templateType),custom:doc})
export function artifactFor(doc:CustomDocument):Artifact {
  const d=doc.data
  if(doc.templateType==='chat')return {kind:'chat',masthead:d.participants||toolNames.chat,heading:doc.title,
    messages:(doc.messages||[]).map(message=>[message.sender,message.time,message.body])}
  if(doc.templateType==='sms'||doc.templateType==='call')return {kind:'chat',masthead:toolNames[doc.templateType],heading:d.sender||d.caller||doc.title,
    messages:[[d.sender||d.caller||'Người liên hệ','',d.body||'']]}
  const kind:Extract<Artifact['kind'],'paper'|'browser'|'record'> = doc.templateType==='document'?'paper':
    doc.templateType==='browser'||doc.templateType==='portal'?'browser':'record'
  return {kind,masthead:d.address||d.organization||d.bank||toolNames[doc.templateType],heading:d.heading||d.subject||doc.title,
    fields:fields[doc.templateType].filter(field=>field.key!=='body'&&field.key!=='heading'&&!!d[field.key])
      .map(field=>[field.label,d[field.key]]),paragraphs:d.body?[d.body]:undefined}
}

export const fields:Record<ToolKind,{key:string;label:string;multi?:boolean}[]> = {
  email:[{key:'sender',label:'Người gửi'},{key:'subject',label:'Tiêu đề'},{key:'body',label:'Nội dung',multi:true}],
  sms:[{key:'sender',label:'Tên hoặc số người gửi'},{key:'body',label:'Tin nhắn',multi:true}],
  chat:[{key:'participants',label:'Người tham gia'}],
  directory:[{key:'contact',label:'Tên liên hệ'},{key:'organization',label:'Đơn vị'},{key:'phone',label:'Số điện thoại mô phỏng'},{key:'body',label:'Thông tin xác minh',multi:true}],
  browser:[{key:'address',label:'Địa chỉ website mô phỏng'},{key:'heading',label:'Tiêu đề trang'},{key:'body',label:'Nội dung trang',multi:true}],
  transaction:[{key:'bank',label:'Ngân hàng'},{key:'owner',label:'Chủ tài khoản'},{key:'account',label:'Số tài khoản mô phỏng'},{key:'amount',label:'Số tiền'},{key:'body',label:'Nội dung giao dịch',multi:true}],
  call:[{key:'caller',label:'Người gọi'},{key:'phone',label:'Số điện thoại mô phỏng'},{key:'body',label:'Nội dung cuộc gọi',multi:true}],
  portal:[{key:'organization',label:'Tên trường'},{key:'heading',label:'Mục thông tin'},{key:'student',label:'Họ tên sinh viên (không bắt buộc)'},{key:'studentId',label:'Mã sinh viên mô phỏng (không bắt buộc)'},{key:'body',label:'Nội dung hồ sơ',multi:true}],
  document:[{key:'organization',label:'Đơn vị ban hành'},{key:'number',label:'Số văn bản'},{key:'body',label:'Nội dung',multi:true}],
  social:[{key:'author',label:'Tên trang hoặc người đăng'},{key:'time',label:'Thời gian'},{key:'body',label:'Bài đăng',multi:true}],
  shopping:[{key:'shop',label:'Cửa hàng'},{key:'order',label:'Mã đơn mô phỏng'},{key:'body',label:'Thông tin đơn hàng',multi:true}],
  app:[{key:'name',label:'Tên ứng dụng'},{key:'publisher',label:'Nhà phát hành'},{key:'body',label:'Thông tin kiểm tra',multi:true}],
  media:[{key:'source',label:'Nguồn tư liệu'},{key:'time',label:'Thời gian'},{key:'body',label:'Mô tả tư liệu',multi:true}],
  qr:[{key:'owner',label:'Chủ tài khoản'},{key:'account',label:'Mã tài khoản mô phỏng'},{key:'body',label:'Thông tin đối chiếu',multi:true}]
}

export function ToolCollection({documents,onCollect,found,preview=false}:{documents:CustomDocument[];onCollect?:(id:string)=>void;found?:string[];preview?:boolean}) {
  const kind=documents[0]?.templateType||'document'
  const tool=toolFor(kind)
  return <div className={`sim chapter-sim level-documents tool-${tool} custom-tool-collection`}><div className="app-brand"><Icon name={tool}/>{toolNames[kind]}</div>
    <div className="app-content">{documents.map(doc=><article className="chapter-record" key={doc.id} data-collected={found?.includes(doc.id)}>
      <small className="artifact-file-type"><Icon name={tool}/>{toolNames[doc.templateType]} · {doc.id}
        {found?.includes(doc.id)&&<span className="collected-label">Đã lưu</span>}</small>
      <h3>{doc.title||'Tài liệu mới'}</h3>
      <EvidencePreview doc={evidenceFor(doc)} label={found?.includes(doc.id)?'Đọc lại':'Mở tài liệu'} isNew={!preview&&!found?.includes(doc.id)} onOpen={preview?undefined:()=>onCollect?.(doc.id)}/></article>)}
    </div></div>
}
