import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import ts from '../node_modules/typescript/lib/typescript.js'
const compiled=ts.transpileModule(readFileSync(new URL('../src/studio/peer-review-data.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {newReview,reviewTotal,reviewComplete,parseReviews,saveReviewInList,reviewCriteria}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'))
test('rubric uses the six requested weights and does not count unanswered criteria',()=>{
  assert.deepEqual(reviewCriteria.map(c=>c.weight),[15,25,25,20,10,5])
  reviewCriteria.forEach((criterion,index)=>{
    const ratings=Array(6).fill(0);ratings[index]=5
    assert.equal(reviewTotal(ratings),criterion.weight)
  })
  assert.equal(reviewTotal([3,0,3,4,2,0]),44)
  assert.equal(reviewTotal([5,5,5,5,5,5]),100)
  assert.equal(reviewTotal([1,1,1,1,1,1]),20)
})
test('requires all six ratings and a conclusion before save',()=>{
  const r=newReview('custom:one','1');assert.equal(reviewComplete(r),false)
  r.ratings=[5,4,3,2,1,5];assert.equal(reviewComplete(r),false)
  r.conclusion='revise';assert.equal(reviewComplete(r),true)
  r.ratings[2]=6;assert.equal(reviewComplete(r),false)
})
test('saved review round trip replaces only the matching case',()=>{
  const r={...newReview('custom:one','1'),ratings:[5,4,3,2,1,5],conclusion:'agree',comment:'Góp ý',savedAt:'2026-12-12'}
  const other={...r,caseKey:'custom:two'}
  const all=saveReviewInList([r,other],{...r,comment:'Đã cập nhật',savedAt:'2026-12-13'})
  assert.equal(all.length,2);assert.equal(all.find(x=>x.caseKey===r.caseKey).comment,'Đã cập nhật')
  assert.equal(all.find(x=>x.caseKey===r.caseKey).history.length,2)
  assert.equal(all.find(x=>x.caseKey===r.caseKey).history[0].comment,'Đã cập nhật')
  assert.equal(all.find(x=>x.caseKey===r.caseKey).history[1].comment,'Góp ý')
  assert.deepEqual(parseReviews(JSON.stringify(all)),all)
  assert.deepEqual(parseReviews('{'),[])
  assert.deepEqual(parseReviews(JSON.stringify([{...r,ratings:[99]}])),[])
})
