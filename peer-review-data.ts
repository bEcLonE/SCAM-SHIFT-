export const reviewKey='scam-shift.peer-reviews.v1'
export const reviewCriteria=[
  {title:'Tính thực tiễn',description:'Tình huống phù hợp thực tế, có nguồn tham khảo đáng tin cậy.',weight:15},
  {title:'Tính logic của bằng chứng',description:'Tài liệu có liên quan, đủ căn cứ để đối chiếu và kiểm chứng.',weight:25},
  {title:'Tính chính xác của kết luận',description:'Đáp án chính xác, lập luận hợp lý, không suy diễn.',weight:25},
  {title:'Chất lượng bài học và hướng dẫn xử lý',description:'Bài học rút ra phù hợp với tình huống, hướng dẫn người dân chính xác, an toàn và có khả năng áp dụng thực tế.',weight:20},
  {title:'Chất lượng trình bày và trải nghiệm',description:'Nội dung rõ ràng, giao diện dễ sử dụng, độ khó phù hợp.',weight:10},
  {title:'Trách nhiệm đối với nội dung số',description:'Bảo vệ thông tin cá nhân, minh bạch trong sử dụng AI.',weight:5}
] as const
export type ReviewHistoryEntry={revision:string;ratings:number[];comment:string;conclusion:'agree'|'revise';savedAt:string}
export type Review={caseKey:string;revision:string;ratings:number[];comment:string;conclusion:''|'agree'|'revise';savedAt:string;history?:ReviewHistoryEntry[]}
export const newReview=(caseKey:string,revision:string):Review=>({caseKey,revision,ratings:[0,0,0,0,0,0],comment:'',conclusion:'',savedAt:'',history:[]})
export function reviewTotal(ratings:number[]){return reviewCriteria.reduce((sum,c,i)=>sum+(Number.isInteger(ratings[i])&&ratings[i]>=1&&ratings[i]<=5?ratings[i]*c.weight/5:0),0)}
export function reviewComplete(review:Review){return review.ratings.length===6&&review.ratings.every(n=>Number.isInteger(n)&&n>=1&&n<=5)&&['agree','revise'].includes(review.conclusion)}
function validRatings(ratings:unknown):ratings is number[]{return Array.isArray(ratings)&&ratings.length===6&&ratings.every((n:unknown)=>typeof n==='number'&&Number.isInteger(n)&&n>=1&&n<=5)}
function validHistoryEntry(v:unknown):v is ReviewHistoryEntry{return !!v&&typeof v==='object'&&typeof (v as ReviewHistoryEntry).revision==='string'&&validRatings((v as ReviewHistoryEntry).ratings)&&typeof (v as ReviewHistoryEntry).comment==='string'&&['agree','revise'].includes((v as ReviewHistoryEntry).conclusion)&&typeof (v as ReviewHistoryEntry).savedAt==='string'}
export function parseReviews(raw:string):Review[]{
  try{const value:unknown=JSON.parse(raw);if(!Array.isArray(value))return [];return value.filter((v):v is Review=>!!v&&typeof v==='object'&&typeof v.caseKey==='string'&&typeof v.revision==='string'&&validRatings(v.ratings)&&typeof v.comment==='string'&&['agree','revise'].includes(v.conclusion)&&typeof v.savedAt==='string'&&(v.history===undefined||(Array.isArray(v.history)&&v.history.every(validHistoryEntry))))}
  catch{return []}
}
export function reviewHistoryOf(review?:Review):ReviewHistoryEntry[]{
  if(!review)return []
  if(Array.isArray(review.history)&&review.history.length)return review.history
  if(review.savedAt&&reviewComplete(review))return [{revision:review.revision,ratings:[...review.ratings],comment:review.comment,conclusion:review.conclusion as 'agree'|'revise',savedAt:review.savedAt}]
  return []
}
export function saveReviewInList(all:Review[],next:Review){
  const prev=all.find(r=>r.caseKey===next.caseKey)
  const entry:ReviewHistoryEntry={revision:next.revision,ratings:[...next.ratings],comment:next.comment,conclusion:next.conclusion as 'agree'|'revise',savedAt:next.savedAt}
  const saved:Review={...next,history:[entry,...reviewHistoryOf(prev)]}
  return [...all.filter(r=>r.caseKey!==next.caseKey),saved]
}
