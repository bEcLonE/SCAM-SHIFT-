import { chapter } from './chapter'
import type { CustomDocument } from '../studio/custom-cases'
export { shiftDate } from './chapter'
export type Status = 'UNASSESSED' | 'CONFIRMED' | 'REFUTED' | 'INCONCLUSIVE'
export type Verdict = 'APPROVE' | 'VERIFY' | 'DENY' | 'PAY_NOW' | 'ACCUSE' | 'UNVERIFIED' | 'FALSE_EVENT' | 'ACCOUNT_MISMATCH'
export type Tool = 'phone' | 'portal' | 'directory' | 'transaction' | 'email' | 'browser' | 'call' | 'shopping' | 'document' | 'social' | 'app' | 'media' | 'qr'
export type Evidence = { id: string; title: string; text: string; tool?:Tool; summary?:string; stampText?:string; custom?:CustomDocument }
type Claim = { text: string; status: Status; sources: string[] }
export type Case = {
  title: string; topic: string; level: number; name: string; age: number; job: string; time: string
  caseId?:string; handedOver?:string[]; totalDocuments?:number; verdictOptions?:Partial<Record<Verdict,string>>
  report: string; request: string; questions: [string, string][]; tools: Tool[]
  evidence: Record<string, Evidence>; claims: Claim[]; verdict: Verdict; lesson: string
}
const evidence = (id: string, title: string, text: string): Evidence => ({ id, title, text })
const claim = (text: string, status: Status, ...sources: string[]): Claim => ({ text, status, sources })


export const cases: Case[] = chapter.map(entry => entry.game)

export const practice: Case = {
  title:'LIBRARY NOTICE', topic:'Lịch nhận sách đặt trước', level:1, name:'Trịnh An', age:24, job:'Nhân viên văn phòng', time:'07:50',
  report:'Tôi có sách đặt trước. Tin nhắn bảo thư viện mở cửa lúc 08:00, nhưng tôi nhớ giờ mở cửa đã đổi.',
  request:'Tôi có nên đến nhận sách lúc 08:00 không?',
  questions:[['Bạn đã kiểm tra lịch hôm nay chưa?', 'Tôi chưa xem lịch công bố của thư viện.']],
  tools:['phone','directory'], totalDocuments:2,
  evidence:{
    message:{...evidence('message','Tin nhắn về lịch mở cửa','Thư viện Sông Xanh mở cửa lúc 08:00 hôm nay.'),tool:'phone'},
    directory:{...evidence('directory','Quầy Bạn đọc Sông Xanh','Lịch công bố hôm nay: mở cửa từ 09:00. Quầy nhận sách hoạt động từ giờ mở cửa.'),tool:'directory'}
  },
  claims:[claim('Thư viện mở cửa lúc 08:00 hôm nay.','REFUTED','directory')],
  verdict:'DENY', lesson:'Đối chiếu lịch trong tin nhắn với giờ công bố của địa điểm trước khi đi.'
}
