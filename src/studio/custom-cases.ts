import type { Status, Verdict } from '../game/cases'
import type { Finding } from '../game/scoring'
import { validateEvidenceLayout } from '../evidence/ai-evidence'
import type { EvidenceLayout } from '../evidence/ai-evidence'

export const customKey = 'scam-shift.custom-cases.v1'
export const schemaVersion = 1
export const toolKinds = ['email','sms','chat','directory','browser','transaction','call','portal','document','social','shopping','app','media','qr'] as const
export type ToolKind = typeof toolKinds[number]
export const authoringToolKinds = ['email','sms','chat','directory','transaction','portal','document','social','qr'] as const satisfies readonly ToolKind[]
export const toolNames:Record<ToolKind,string> = {
  email:'Hộp thư',sms:'Điện thoại',chat:'Đoạn chat',directory:'Danh bạ',browser:'Trình duyệt',
  transaction:'Giao dịch',call:'Cuộc gọi',portal:'Cổng sinh viên',document:'Văn bản',
  social:'Mạng xã hội',shopping:'Mua sắm',app:'Ứng dụng',media:'Tư liệu',qr:'Mã QR'
}
export type Message = {sender:string;time:string;body:string}
export type CustomDocument = {id:string;templateType:ToolKind;title:string;data:Record<string,string>;messages?:Message[];designMode?:'template'|'ai';aiLayout?:EvidenceLayout;aiJson?:string}
export type CustomClaim = {id:string;text:string;answer:Exclude<Status,'UNASSESSED'>|'';sets:string[][];explanation:string}
export type CustomSubmission = {findings:Finding[];verdict:string;found:string[]}
export type DecisionOption = {id:string;text:string}
export type CustomCase = {
  schemaVersion:number;id:string;version:number;updatedAt:string;title:string;author:string;topic:string;
  reporter:string;report:string;request:string;reference:string;
  claims:CustomClaim[];documents:CustomDocument[];verdict:Extract<Verdict,'APPROVE'|'VERIFY'|'DENY'>|'';
  decisionOptions:DecisionOption[];correctDecisionId:string;
  conclusion:string;guidance:string;latest?:{version:number;score:number;submission:CustomSubmission}
}
export const newId = () => globalThis.crypto?.randomUUID?.() ?? `case-${Date.now()}-${Math.random().toString(36).slice(2)}`
export const emptyCase = ():CustomCase => ({schemaVersion,id:newId(),version:1,updatedAt:new Date().toISOString(),title:'',author:'',topic:'',reporter:'',report:'',request:'',reference:'',claims:[],documents:[],verdict:'',decisionOptions:[{id:newId(),text:''},{id:newId(),text:''}],correctDecisionId:'',conclusion:'',guidance:''})
const legacyDecisions:DecisionOption[]=[{id:'APPROVE',text:'Cho phép thực hiện'},{id:'VERIFY',text:'Tiếp tục xác minh'},{id:'DENY',text:'Từ chối yêu cầu'}]
const isObject = (v:unknown):v is Record<string,unknown> => !!v && typeof v==='object' && !Array.isArray(v)
export function parseCase(input:unknown):CustomCase {
  if (!isObject(input) || input.schemaVersion!==schemaVersion || typeof input.id!=='string' ||
    !Number.isInteger(input.version) || !Array.isArray(input.claims) || !Array.isArray(input.documents)) throw Error('File không đúng định dạng màn chơi SCAM SHIFT.')
  for(const key of ['title','author','topic','reporter','report','request','reference','conclusion','guidance','updatedAt'])
    if(typeof input[key]!=='string') throw Error(`Thiếu trường ${key}.`)
  if(!['','APPROVE','VERIFY','DENY'].includes(String(input.verdict))) throw Error('Quyết định không hợp lệ.')
  const decisionOptions=input.decisionOptions===undefined ? legacyDecisions : input.decisionOptions
  if(!Array.isArray(decisionOptions) || decisionOptions.length>12 || decisionOptions.some(option=>!isObject(option)||typeof option.id!=='string'||!option.id||typeof option.text!=='string') ||
    new Set(decisionOptions.map(option=>option.id)).size!==decisionOptions.length) throw Error('Phương án xử lý không hợp lệ.')
  const correctDecisionId=input.correctDecisionId===undefined ? String(input.verdict) : input.correctDecisionId
  if(typeof correctDecisionId!=='string' || (correctDecisionId && !decisionOptions.some(option=>option.id===correctDecisionId))) throw Error('Đáp án xử lý không hợp lệ.')
  if(input.claims.length>30 || input.documents.length>100) throw Error('Số lời khẳng định hoặc tài liệu vượt giới hạn.')
  const ids=new Set<string>()
  for(const doc of input.documents) {
    if(!isObject(doc) || typeof doc.id!=='string' || !doc.id || ids.has(doc.id) || typeof doc.title!=='string' ||
      !toolKinds.includes(doc.templateType as ToolKind) || !isObject(doc.data) ||
      Object.values(doc.data).some(v=>typeof v!=='string') ||
      (doc.messages!==undefined && (!Array.isArray(doc.messages) || doc.messages.some((m:unknown)=>!isObject(m)||['sender','time','body'].some(k=>typeof m[k]!=='string'))))) throw Error('Tài liệu hoặc ID tài liệu không hợp lệ.')
    ids.add(doc.id)
    if(doc.designMode!==undefined&&!['template','ai'].includes(String(doc.designMode)))throw Error(`Tài liệu ${doc.id}: phương thức thiết kế không hợp lệ.`)
    if(doc.aiJson!==undefined&&(typeof doc.aiJson!=='string'||doc.aiJson.length>200000))throw Error(`Tài liệu ${doc.id}: JSON thiết kế vượt giới hạn.`)
    if(doc.aiLayout!==undefined){if(doc.designMode!=='ai')throw Error(`Tài liệu ${doc.id}: giao diện AI thiếu phương thức thiết kế.`);validateEvidenceLayout(doc.aiLayout,{title:doc.title as string,data:doc.data as Record<string,string>})}
  }
  const claimIds=new Set<string>()
  for(const claim of input.claims) {
    if(!isObject(claim) || typeof claim.id!=='string' || claimIds.has(claim.id) || typeof claim.text!=='string' ||
      typeof claim.explanation!=='string' || !['','CONFIRMED','REFUTED','INCONCLUSIVE'].includes(String(claim.answer)) ||
      !Array.isArray(claim.sets) || claim.sets.some((set:unknown)=>!Array.isArray(set) || set.some(id=>typeof id!=='string' || !ids.has(id)))) throw Error('Lời khẳng định hoặc căn cứ không hợp lệ.')
    claimIds.add(claim.id)
  }
  // Copy only known fields. Never interpret imported text as HTML.
  const value=input as unknown as CustomCase
  const rawLatest=input.latest
  const latest=isObject(rawLatest) && Number.isInteger(rawLatest.version) && typeof rawLatest.score==='number' &&
    isObject(rawLatest.submission) && Array.isArray(rawLatest.submission.found) && Array.isArray(rawLatest.submission.findings) &&
    typeof rawLatest.submission.verdict==='string' && rawLatest.submission.found.every((id:unknown)=>typeof id==='string') &&
    rawLatest.submission.findings.every((f:unknown)=>isObject(f) && typeof f.status==='string' && Array.isArray(f.sources) && f.sources.every((id:unknown)=>typeof id==='string'))
    ? {version:rawLatest.version as number,score:rawLatest.score,submission:rawLatest.submission as CustomSubmission} : undefined
  return {schemaVersion,id:value.id,version:value.version,updatedAt:value.updatedAt,title:value.title,author:value.author,
    topic:value.topic,reporter:value.reporter,report:value.report,request:value.request,reference:value.reference,
    claims:value.claims.map(c=>({id:c.id,text:c.text,answer:c.answer,sets:c.sets.map(s=>[...s]),explanation:c.explanation})),
    documents:value.documents.map(d=>({id:d.id,templateType:d.designMode==='ai'?'document':d.templateType,title:d.title,data:{...d.data},messages:d.messages?.map(m=>({...m})),designMode:d.designMode,aiLayout:d.aiLayout,aiJson:d.aiJson})),
    verdict:value.verdict,decisionOptions:decisionOptions.map(option=>({id:option.id,text:option.text})),correctDecisionId,
    conclusion:value.conclusion,guidance:value.guidance,latest}
}
export function validateCase(c:CustomCase):{step:number;message:string}[] {
  const errors:{step:number;message:string}[]=[]
  const required:Partial<Record<ToolKind,string[]>>={
    email:['sender','subject','body'],sms:['sender','body'],chat:['participants'],
    directory:['contact','organization','phone'],browser:['address','heading','body'],
    transaction:['bank','owner','account','amount','body'],call:['caller','body'],
    portal:['organization','body'],document:['organization','body'],social:['author','body'],
    shopping:['shop','body'],app:['name','body'],media:['source','body'],qr:['owner','account']
  }
  for(const [key,label] of [['title','Tên màn'],['author','Người tạo'],['topic','Chủ đề'],['reporter','Nhân vật'],['report','Lời trình báo'],['request','Yêu cầu hỗ trợ']] as const)
    if(!c[key].trim()) errors.push({step:0,message:`Bối cảnh: thiếu ${label}.`})
  if(!c.claims.length) errors.push({step:1,message:'Lời khẳng định: cần ít nhất một lời.'})
  c.claims.forEach((claim,i)=>{if(!claim.text.trim())errors.push({step:1,message:`Lời khẳng định ${i+1}: thiếu nội dung.`})})
  if(c.documents.length<2) errors.push({step:2,message:'Bằng chứng: cần ít nhất hai tài liệu.'})
  c.documents.forEach((doc,i)=>{
    if(doc.designMode==='ai'){
      try{if(!doc.aiLayout)throw Error('Nhập JSON hợp lệ và bấm Lưu bằng chứng.');validateEvidenceLayout(doc.aiLayout,doc)}catch(e){errors.push({step:2,message:`Tài liệu ${i+1}: ${e instanceof Error?e.message:'Giao diện AI không hợp lệ.'}`})}
      return
    }
    if(!doc.title.trim() || required[doc.templateType]?.some(key=>!doc.data[key]?.trim()) ||
      (doc.templateType==='chat' && (!doc.messages?.length || doc.messages.some(m=>!m.sender.trim()||!m.body.trim()))))
      errors.push({step:2,message:`Tài liệu ${i+1}: thiếu tên hoặc trường bắt buộc của ${toolNames[doc.templateType]}.`})
  })
  c.claims.forEach((claim,i)=>{
    if(!claim.answer || !claim.explanation.trim() || !claim.sets.some(set=>set.length>0) ||
      claim.sets.some(set=>set.some(id=>!c.documents.some(doc=>doc.id===id))))
      errors.push({step:3,message:`Kết luận: lời khẳng định ${i+1} thiếu đáp án, giải thích hoặc căn cứ hợp lệ.`})
  })
  if(c.decisionOptions.length<2 || c.decisionOptions.some(option=>!option.text.trim()) || !c.decisionOptions.some(option=>option.id===c.correctDecisionId) ||
    !c.conclusion.trim() || !c.guidance.trim())errors.push({step:3,message:'Kết luận: cần ít nhất hai phương án xử lý, đánh dấu đáp án, giải thích và hướng dẫn người dân.'})
  return errors
}
export function loadCustomCases():CustomCase[] {
  try {const stored=JSON.parse(localStorage.getItem(customKey)||'[]');return Array.isArray(stored)?stored.flatMap(v=>{try{return [parseCase(v)]}catch{return []}}).reduceRight<CustomCase[]>((all,c)=>upsertCustomCase(all,c),[]):[]}
  catch{return []}
}
export function upsertCustomCase(items:CustomCase[],next:CustomCase):CustomCase[] {
  const index=items.findIndex(item=>item.id===next.id)
  if(index<0)return [next,...items]
  const result=items.filter(item=>item.id!==next.id)
  result.splice(index,0,next)
  return result
}
export function scoreCustom(c:CustomCase,s:CustomSubmission) {
  const collected=new Set(s.found.filter(id=>c.documents.some(doc=>doc.id===id)))
  const n=c.claims.length || 1
  const detail=c.claims.map((claim,i)=>{
    const finding=s.findings[i] ?? {status:'UNASSESSED' as Status,sources:[],reason:''}
    const selected=[...new Set(finding.sources)].filter(id=>collected.has(id))
    const sets=claim.sets.filter(set=>set.length>0)
    const matched=sets.some(set=>set.every(id=>selected.includes(id)))
    const useful=new Set(sets.flat())
    const extra=selected.filter(id=>!useful.has(id))
    const ratio=sets.length?Math.max(...sets.map(set=>set.filter(id=>selected.includes(id)).length/set.length)):0
    const answerMax=Math.round(30*(i+1)/n)-Math.round(30*i/n)
    const evidenceMax=Math.round(20*(i+1)/n)-Math.round(20*i/n)
    const answer=finding.status===claim.answer?answerMax:0
    const evidence=finding.status===claim.answer?Math.max(0,Math.min(matched?evidenceMax:Math.max(0,evidenceMax-1),Math.round(ratio*evidenceMax))-extra.length):0
    const investigated=sets.some(set=>set.every(id=>collected.has(id)))
    return {answer,evidence,answerMax,evidenceMax,matched,extra,investigated,selected,sets}
  })
  const verification=detail.reduce((sum,d)=>sum+d.answer+d.evidence,0)
  const investigation=Math.round(30*detail.filter(d=>d.investigated).length/n)
  const required=c.claims.every((_,i)=>detail[i].investigated)
  const decision=s.verdict===c.correctDecisionId && required ? 20 : 0
  return {decision,verification,investigation,total:Math.min(100,decision+verification+investigation),detail}
}
