import { chapter } from './chapter'
import type { ClaimRubric, GuidanceStep } from './chapter'
import type { Case, Status, Verdict } from './cases'

export type Finding = { status: Status; sources: string[]; reason: string }
export type Submission = { findings: Finding[]; verdict: Verdict; advice?: number; found: string[]; legacy?: boolean }
export const unassessed = (): Finding => ({status:'UNASSESSED',sources:[],reason:''})
export const viralDocumentConfirmation = 'L5-C03'

type Brief = {steps:string[][]; required:Partial<Record<number,string[][]>>; guidance:GuidanceStep[]; consequence:string; summary:string[]; analysis:[string,string][]; rubrics?:ClaimRubric[]; supporting?:Partial<Record<number,string[]>>}

export const briefs: Brief[] = [
  ...chapter.map(entry => entry.brief),
  { steps:[['message'],['directory']], required:{}, guidance:['Đến nhận sách từ 09:00 theo lịch công bố.'], consequence:'Trong tình huống luyện tập, bạn có thể đến trước giờ phục vụ.',
    summary:['Quầy Bạn đọc công bố mở từ 09:00.','Giờ 08:00 chỉ xuất hiện trong tin nhắn.'],
    analysis:[
      ['Lịch từ Quầy Bạn đọc ghi giờ mở cửa và giờ nhận sách đều bắt đầu lúc 09:00. Đây là lịch của đơn vị vận hành quầy, nên có giá trị hơn mốc giờ truyền qua tin nhắn.','Trịnh An có thể đến trước giờ phục vụ và phải quay lại.']
    ] }
]

export const sourceGroups = (game: Case, index: number, claim: number): string[][] =>
  briefs[index].required[claim] ?? [game.claims[claim].sources]

export const formatPoints = (points:number) => Math.floor(points).toLocaleString('vi-VN')

// Split each budget into whole points while preserving its exact total.
const claimShare = (budget:number,index:number,count:number) =>
  Math.round(budget*(index+1)/count)-Math.round(budget*index/count)

export function evaluate(game: Case, index: number, submission: Submission) {
  const brief = briefs[index]
  const practice = index === chapter.length
  const collected = new Set(submission.found.filter(id=>!!game.evidence[id]))
  const claims = game.claims.map((claim, i) => {
    const finding = submission.findings[i] ?? unassessed()
    const rubric = brief.rubrics?.[i]
    const groups = sourceGroups(game,index,i)
    const sets = rubric?.sets
    const sources = [...new Set(finding.sources)].filter(id=>collected.has(id))
    const relevant = sources.filter(id=>(sets ?? groups).some(group=>group.includes(id)))
    const supportingSources = rubric?.supporting ?? brief.supporting?.[i] ?? []
    const supporting = sources.filter(id=>supportingSources.includes(id))
    const extra = sources.filter(id=>!relevant.includes(id) && !supporting.includes(id))
    const gaps = sets?.map(set=>set.filter(id=>!relevant.includes(id)).sort())
    const missingOptions = gaps?.filter((gap,i)=>!gaps.some((other,j)=>
      (other.length<gap.length || (j<i && other.length===gap.length)) && other.every(id=>gap.includes(id))))
    const matched = missingOptions?.reduce<string[]|undefined>((closest,gap)=>
      !closest || gap.length<closest.length ? gap : closest,undefined)
    const missing = matched ? matched.map(id=>[id]) : groups.filter(group=>!group.some(id=>relevant.includes(id)))
    const complete = missing.length===0
    const correct = finding.status===claim.status
    const answerMax = rubric?.answer ?? claimShare(30,i,game.claims.length)
    const evidenceMax = rubric?.evidence ?? claimShare(20,i,game.claims.length)
    const matchRatio = sets
      ? Math.max(...sets.map(set=>set.filter(id=>relevant.includes(id)).length/set.length))
      : groups.length ? (groups.length-missing.length)/groups.length : 1
    const partial = Math.max(matchRatio,supporting.length ? .25 : 0)
    const ratio = finding.status==='UNASSESSED' ? 0 : correct ? partial
      : relevant.length || supporting.length ? Math.min(.5,partial) : 0
    const earnedEvidence = correct
      ? Math.min(complete ? evidenceMax : evidenceMax-1,Math.round(ratio*evidenceMax))
      : Math.floor(ratio*evidenceMax)
    const deduction = Math.min(earnedEvidence,Math.floor(evidenceMax/2),extra.length)
    const answerPoints = correct ? answerMax : 0
    const evidencePoints = earnedEvidence-deduction
    const max = practice ? 30 : answerMax+evidenceMax
    const points = practice
      ? Math.round(max*(correct ? complete && !extra.length ? 1 : relevant.length ? .6 : .4 : 0))
      : answerPoints+evidencePoints
    return {finding,groups,sets,relevant,missing,missingOptions,supporting,supportingSources,extra,correct,complete,supported:complete && !extra.length,
      points,max,answerPoints,answerMax,evidencePoints,evidenceMax,deduction,rubric}
  })
  const found = brief.steps.map(group => group.some(id => collected.has(id)))
  const verification = claims.reduce((sum, claim) => sum + claim.points,0)
  const investigationMax = 30
  const investigation = found.length ? Math.floor(investigationMax * found.filter(Boolean).length / found.length) : 0
  const unsafe = !practice && (submission.verdict === 'PAY_NOW' || submission.verdict === 'ACCUSE' || (submission.verdict === 'APPROVE' && game.verdict !== 'APPROVE'))
  const decisionMax = practice ? 40 : 20
  const verificationMax = practice ? 30 : 50
  const decisionEvidenceMissing = game.caseId==='CASE-005' && !collected.has(viralDocumentConfirmation)
  const decision = submission.verdict === game.verdict && !decisionEvidenceMissing ? decisionMax : 0
  const advice = 0
  const total = verification + investigation + decision
  const grade = total >= 90 ? 'S' : total >= 80 ? 'A' : total >= 65 ? 'B' : total >= 50 ? 'C' : 'D'
  return {claims,found,verification,verificationMax,investigation,investigationMax,decision,decisionMax,decisionEvidenceMissing,advice,total,grade,unsafe,practice,
    accuracy:claims.reduce((sum,claim)=>sum+claim.answerPoints,0),
    evidence:claims.reduce((sum,claim)=>sum+claim.evidencePoints,0)}
}
